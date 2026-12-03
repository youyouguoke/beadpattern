import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { getDB } from '../lib/db';
import { success } from '../lib/response';
import { AppError } from '../lib/errors';
import { generateId, normalizeSlug } from '../lib/slug';
import { generateSvgPattern } from '../lib/svg';
import { computeStats } from '../lib/colors';
import type { Bindings } from '../lib/env';

const generate = new Hono<{ Bindings: Bindings }>();

const GenerateRequestSchema = z.object({
  prompt: z.string().min(1).max(200),
  width: z.coerce.number().int().min(8).max(64).optional().default(29),
  height: z.coerce.number().int().min(8).max(64).optional().default(29),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional().default('easy'),
  style: z.string().max(50).optional(),
  seed: z.string().max(100).optional(),
});

type GenerateInput = z.infer<typeof GenerateRequestSchema>;

// Perler / Artkal starter palette (40 colors, same as bead_colors seed)
const BASE_PALETTE: { hex: string; name: string; family?: string }[] = [
  { hex: '#ffffff', name: 'White', family: 'neutral' },
  { hex: '#000000', name: 'Black', family: 'neutral' },
  { hex: '#ff0000', name: 'Red', family: 'red' },
  { hex: '#ff7f00', name: 'Orange', family: 'orange' },
  { hex: '#ffff00', name: 'Yellow', family: 'yellow' },
  { hex: '#00aa00', name: 'Green', family: 'green' },
  { hex: '#006400', name: 'Dark Green', family: 'green' },
  { hex: '#0066ff', name: 'Blue', family: 'blue' },
  { hex: '#00008b', name: 'Dark Blue', family: 'blue' },
  { hex: '#800080', name: 'Purple', family: 'purple' },
  { hex: '#ff69b4', name: 'Pink', family: 'pink' },
  { hex: '#ffb6c1', name: 'Light Pink', family: 'pink' },
  { hex: '#8b4513', name: 'Brown', family: 'brown' },
  { hex: '#d2b48c', name: 'Tan', family: 'brown' },
  { hex: '#fffdd0', name: 'Cream', family: 'neutral' },
  { hex: '#808080', name: 'Gray', family: 'neutral' },
  { hex: '#d3d3d3', name: 'Light Gray', family: 'neutral' },
  { hex: '#f5f5dc', name: 'Beige', family: 'neutral' },
  { hex: '#00ffff', name: 'Cyan', family: 'blue' },
  { hex: '#ff00ff', name: 'Magenta', family: 'purple' },
];

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) - h + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pickPalette(input: GenerateInput): string[] {
  const rand = seededRandom(hashString(input.seed ?? input.prompt));
  const base = BASE_PALETTE.map((p) => p.hex);
  // Always include white, black, and one accent color family
  const accentFamilies = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown'];
  const family = accentFamilies[Math.floor(rand() * accentFamilies.length)];
  const familyColors = BASE_PALETTE.filter((p) => p.family === family).map((p) => p.hex);
  // 6-10 color palette for the generated pattern
  const count = 6 + Math.floor(rand() * 5);
  const palette = ['#ffffff', '#000000', ...familyColors];
  while (palette.length < count) {
    const c = base[Math.floor(rand() * base.length)];
    if (!palette.includes(c)) palette.push(c);
  }
  return palette.slice(0, count);
}

function generateGrid(input: GenerateInput): { grid: string[][]; palette: string[] } {
  const rows = input.height;
  const cols = input.width;
  const rand = seededRandom(hashString(input.seed ?? input.prompt));
  const palette = pickPalette(input);

  // Simple procedural generation:
  // 1. Fill background with white
  // 2. Add a centered blob with the accent color family
  // 3. Add some random detail pixels
  const grid: string[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => '#ffffff'));

  const centerR = Math.floor(rows / 2);
  const centerC = Math.floor(cols / 2);
  const accentColor = palette[2] ?? '#ff0000';
  const secondaryColor = palette[3] ?? '#000000';
  const outlineColor = '#000000';

  const radius = Math.min(rows, cols) * 0.35;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dist = Math.sqrt((r - centerR) ** 2 + (c - centerC) ** 2);
      if (dist < radius) {
        grid[r][c] = accentColor;
      } else if (dist < radius + 1.5) {
        grid[r][c] = outlineColor;
      }

      // Add a few facial/detail pixels
      if (dist < radius * 0.5) {
        if (rand() < 0.08) grid[r][c] = secondaryColor;
      }
    }
  }

  // Add eyes symmetrically
  const eyeOffset = Math.floor(radius * 0.25);
  if (centerR - eyeOffset >= 0 && centerC - eyeOffset >= 0 && centerC + eyeOffset < cols) {
    grid[centerR - eyeOffset][centerC - eyeOffset] = outlineColor;
    grid[centerR - eyeOffset][centerC + eyeOffset] = outlineColor;
  }

  return { grid, palette };
}

function difficultyToGridSize(difficulty: string): { width: number; height: number } {
  switch (difficulty) {
    case 'easy':
      return { width: 19, height: 19 };
    case 'medium':
      return { width: 29, height: 29 };
    case 'hard':
      return { width: 39, height: 39 };
    default:
      return { width: 29, height: 29 };
  }
}

function getClientFingerprint(c: any): string {
  const clientId = c.req.query('client_id');
  if (clientId) return clientId;
  const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';
  const ua = c.req.header('user-agent') || 'unknown';
  return `${ip}:${ua.slice(0, 8)}`;
}

async function hasRecentGeneration(
  db: ReturnType<typeof getDB>,
  fingerprint: string
): Promise<boolean> {
  const row = await db.queryOne<{ count: number }>(
    `SELECT COUNT(*) as count FROM generation_logs
     WHERE fingerprint = ? AND created_at > datetime('now', '-5 minutes')`,
    [fingerprint]
  );
  return (row?.count ?? 0) > 2;
}

async function logGeneration(
  db: ReturnType<typeof getDB>,
  fingerprint: string,
  prompt: string
): Promise<void> {
  await db.insert('generation_logs', {
    id: generateId(),
    fingerprint,
    prompt,
    created_at: new Date().toISOString(),
  });
}

async function generatePatternAndStore(
  c: any,
  input: GenerateInput
) {
  const env = c.env;
  if (!env.R2) throw new AppError('R2 storage is not configured', 'R2_NOT_CONFIGURED', 503);

  const db = getDB(env);
  const fingerprint = getClientFingerprint(c);

  const rateLimited = await hasRecentGeneration(db, fingerprint);
  if (rateLimited) {
    throw new AppError('Rate limit exceeded. Try again in 5 minutes.', 'RATE_LIMITED', 429);
  }

  await logGeneration(db, fingerprint, input.prompt);

  const size = difficultyToGridSize(input.difficulty);
  const effectiveWidth = input.width ?? size.width;
  const effectiveHeight = input.height ?? size.height;
  const effectiveInput = { ...input, width: effectiveWidth, height: effectiveHeight };

  const { grid, palette } = generateGrid(effectiveInput);
  const stats = computeStats(grid);
  const gridSize = `${effectiveWidth}x${effectiveHeight}`;
  const slug = normalizeSlug(`generated-${input.prompt}-${Date.now()}`).slice(0, 60);

  // Generate SVG and upload to R2
  const title = `Generated ${input.prompt}`;
  const svg = generateSvgPattern({
    title,
    grid_data: grid,
    color_palette: palette.map((hex) => ({ hex, name: hex })),
    grid_size: gridSize,
    estimated_beads: stats.estimated_beads,
    color_count: stats.color_count,
    scale: 1,
  });

  const svgKey = `generated/${slug}.svg`;
  await env.R2.put(svgKey, new TextEncoder().encode(svg), {
    httpMetadata: { contentType: 'image/svg+xml' },
  });

  const svgUrl = env.R2_PUBLIC_URL ? `${env.R2_PUBLIC_URL}/${svgKey}` : `/media/${svgKey}`;
  const pngUrl = svgUrl; // SVG can be served directly; PNG generation may be added later

  return {
    slug,
    title,
    prompt: input.prompt,
    grid_data: grid,
    color_palette: palette.map((hex) => ({ hex, name: hex })),
    grid_size: gridSize,
    estimated_beads: stats.estimated_beads,
    color_count: stats.color_count,
    difficulty: input.difficulty,
    svg_url: svgUrl,
    png_url: pngUrl,
  };
}

generate.post('/', zValidator('json', GenerateRequestSchema), async (c) => {
  const body = c.req.valid('json');
  const result = await generatePatternAndStore(c, body);
  return c.json(success(result), 201);
});

export default generate;
export { generatePatternAndStore };
