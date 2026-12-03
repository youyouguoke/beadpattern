import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { getDB } from '../lib/db';
import { success, paginated } from '../lib/response';
import { difficultyStringToId } from '../lib/schemas';
import { generateId } from '../lib/slug';
import type { Bindings } from '../lib/env';

const search = new Hono<{ Bindings: Bindings }>();

const SearchQuerySchema = z.object({
  q: z.string().max(200).optional(),
  difficulty: z.union([z.enum(['easy', 'medium', 'hard']), z.coerce.number().int().min(1).max(3)]).optional(),
  tag: z.string().max(100).optional(),
  category: z.string().max(100).optional(),
  collection: z.string().max(100).optional(),
  sort: z.enum(['newest', 'popular', 'views', 'likes']).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(50).optional(),
});

function buildSearchWhere(query: z.infer<typeof SearchQuerySchema>): {
  where: string[];
  params: unknown[];
  searchLike: string | null;
} {
  const where: string[] = ["p.status = 'published'"];
  const params: unknown[] = [];
  const q = (query.q ?? '').trim();
  const searchLike = q ? `%${q.replace(/%/g, '\\\\%').replace(/_/g, '\\\\_')}%` : null;

  if (q) {
    where.push(`(p.title LIKE ? OR p.description LIKE ? OR p.slug LIKE ? OR p.id IN (
      SELECT pt.pattern_id FROM pattern_tags pt
      JOIN tags t ON t.id = pt.tag_id
      WHERE t.name LIKE ? OR t.slug LIKE ?
    ))`);
    params.push(searchLike, searchLike, searchLike, searchLike, searchLike);
  }

  if (query.difficulty) {
    const diffId = difficultyStringToId(query.difficulty);
    where.push('p.difficulty_id = ?');
    params.push(diffId);
  }

  if (query.tag) {
    where.push(`EXISTS (
      SELECT 1 FROM pattern_tags pt
      JOIN tags t ON t.id = pt.tag_id
      WHERE pt.pattern_id = p.id AND (t.slug = ? OR t.name = ?)
    )`);
    params.push(query.tag, query.tag);
  }

  if (query.category) {
    where.push(`EXISTS (
      SELECT 1 FROM pattern_categories pc
      JOIN categories cat ON cat.id = pc.category_id
      WHERE pc.pattern_id = p.id AND cat.slug = ?
    )`);
    params.push(query.category);
  }

  if (query.collection) {
    where.push(`EXISTS (
      SELECT 1 FROM pattern_collections pcoll
      JOIN collections col ON col.id = pcoll.collection_id
      WHERE pcoll.pattern_id = p.id AND col.slug = ?
    )`);
    params.push(query.collection);
  }

  return { where, params, searchLike };
}

function getClientFingerprint(c: any): string {
  const clientId = c.req.query('client_id');
  if (clientId) return clientId;
  const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';
  const ua = c.req.header('user-agent') || 'unknown';
  return `${ip}:${ua.slice(0, 8)}`;
}

search.get('/', zValidator('query', SearchQuerySchema), async (c) => {
  const db = getDB(c.env);
  const query = c.req.valid('query');
  const q = (query.q ?? '').trim();
  const sort = query.sort ?? 'newest';
  const page = query.page ?? 1;
  const limit = query.limit ?? 20;
  const offset = (page - 1) * limit;

  const { where, params, searchLike } = buildSearchWhere(query);

  let orderBy = 'p.created_at DESC';
  if (sort === 'popular' || sort === 'views') {
    orderBy = 'COALESCE(a.views, 0) DESC, p.created_at DESC';
  } else if (sort === 'likes') {
    orderBy = 'COALESCE(a.likes, 0) DESC, p.created_at DESC';
  }

  const countSql = `SELECT COUNT(*) as count FROM patterns p` +
    (where.length > 0 ? ` WHERE ${where.join(' AND ')}` : '');

  const dataSql = `SELECT
    p.id, p.slug, p.title, p.description, p.cover_image, p.difficulty,
    p.grid_size, p.color_palette, p.color_count, p.estimated_beads,
    p.created_at, p.updated_at,
    COALESCE(a.views, 0) as views,
    COALESCE(a.likes, 0) as likes,
    COALESCE(a.downloads, 0) as downloads
   FROM patterns p
   LEFT JOIN analytics a ON a.pattern_id = p.id
   WHERE ${where.join(' AND ')}
   ORDER BY ${orderBy}
   LIMIT ? OFFSET ?`;

  params.push(limit, offset);

  const countRow = await db.queryOne<{ count: number }>(countSql, params.slice(0, -2));
  const total = countRow?.count ?? 0;

  const patterns = await db.query<
    { id: string; slug: string; title: string; description: string | null; cover_image: string | null; difficulty: string; grid_size: string | null; color_palette: string | null; color_count: number | null; estimated_beads: number | null; created_at: string; updated_at: string; views: number; likes: number; downloads: number }
  >(dataSql, params);

  // Facets: tags
  const tagParams: unknown[] = [];
  const tagWhere: string[] = [];
  if (searchLike) {
    tagWhere.push('(t.name LIKE ? OR t.slug LIKE ?)');
    tagParams.push(searchLike, searchLike);
  }
  tagWhere.push('EXISTS (SELECT 1 FROM pattern_tags pt WHERE pt.tag_id = t.id)');

  const tags = q ? await db.query<{ id: string; slug: string; name: string; type: string }>(
    `SELECT id, slug, name, type FROM tags t
     WHERE ${tagWhere.join(' AND ')}
     ORDER BY t.name
     LIMIT 20`,
    tagParams
  ) : [];

  // Facets: categories
  const categories = await db.query<{ id: string; slug: string; name: string; count: number }>(
    `SELECT c.id, c.slug, c.name, COUNT(pc.pattern_id) as count
     FROM categories c
     JOIN pattern_categories pc ON pc.category_id = c.id
     JOIN patterns p ON p.id = pc.pattern_id AND p.status = 'published'
     GROUP BY c.id, c.slug, c.name
     ORDER BY count DESC, c.name
     LIMIT 20`,
    []
  );

  // Facets: collections
  const collections = await db.query<{ id: string; slug: string; title: string; count: number }>(
    `SELECT col.id, col.slug, col.title, COUNT(pc.pattern_id) as count
     FROM collections col
     JOIN pattern_collections pc ON pc.collection_id = col.id
     JOIN patterns p ON p.id = pc.pattern_id AND p.status = 'published'
     GROUP BY col.id, col.slug, col.title
     ORDER BY count DESC, col.title
     LIMIT 20`,
    []
  );

  // Facets: difficulty
  const difficulties = await db.query<{ slug: string; name: string; count: number }>(
    `SELECT d.slug, d.name, COUNT(p.id) as count
     FROM difficulties d
     LEFT JOIN patterns p ON p.difficulty_id = d.id AND p.status = 'published'
     GROUP BY d.id, d.slug, d.name
     ORDER BY d.id`,
    []
  );

  // Log search query
  try {
    await db.insert('search_logs', {
      id: generateId(),
      query: q,
      filters: JSON.stringify({ difficulty: query.difficulty, tag: query.tag, category: query.category, collection: query.collection, sort }),
      result_count: total,
      fingerprint: getClientFingerprint(c),
    });
  } catch {
    // ignore logging errors
  }

  return c.json(success({
    query: q,
    filters: { difficulty: query.difficulty, tag: query.tag, category: query.category, collection: query.collection, sort },
    patterns: paginated(patterns, { page, limit, total }),
    facets: { tags, categories, collections, difficulties },
  }));
});

search.get('/suggestions', zValidator('query', z.object({ q: z.string().min(1).max(200) })), async (c) => {
  const db = getDB(c.env);
  const { q } = c.req.valid('query');
  const like = `%${q.replace(/%/g, '\\\\%').replace(/_/g, '\\\\_')}%`;

  const patterns = await db.query<{ slug: string; title: string }>(
    `SELECT slug, title FROM patterns
     WHERE status = 'published' AND (title LIKE ? OR slug LIKE ?)
     ORDER BY title
     LIMIT 10`,
    [like, like]
  );

  const tags = await db.query<{ slug: string; name: string }>(
    `SELECT slug, name FROM tags
     WHERE name LIKE ? OR slug LIKE ?
     ORDER BY name
     LIMIT 10`,
    [like, like]
  );

  const collections = await db.query<{ slug: string; title: string }>(
    `SELECT slug, title FROM collections
     WHERE title LIKE ? OR slug LIKE ?
     ORDER BY title
     LIMIT 10`,
    [like, like]
  );

  return c.json(success({
    query: q,
    patterns: patterns.map((p) => ({ type: 'pattern', slug: p.slug, title: p.title })),
    tags: tags.map((t) => ({ type: 'tag', slug: t.slug, name: t.name })),
    collections: collections.map((col) => ({ type: 'collection', slug: col.slug, title: col.title })),
  }));
});

search.get('/popular', async (c) => {
  const db = getDB(c.env);

  const queries = await db.query<{ query: string; count: number }>(
    `SELECT query, COUNT(*) as count FROM search_logs
     WHERE created_at > datetime('now', '-30 days')
     GROUP BY query
     ORDER BY count DESC, query
     LIMIT 20`,
    []
  );

  return c.json(success({ queries }));
});

export default search;
