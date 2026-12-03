import { z } from 'zod';
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { getDB } from '../lib/db';
import { success } from '../lib/response';
import { AppError } from '../lib/errors';
import { generateId } from '../lib/slug';
import type { Bindings } from '../lib/env';

const newsletter = new Hono<{ Bindings: Bindings }>();

const SubscribeSchema = z.object({
  email: z.string().email().max(254),
});

function getClientFingerprint(c: any): string {
  const clientId = c.req.query('client_id');
  if (clientId) return clientId;
  const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';
  const ua = c.req.header('user-agent') || 'unknown';
  return `${ip}:${ua.slice(0, 8)}`;
}

async function hasRecentSubscription(
  db: ReturnType<typeof getDB>,
  fingerprint: string
): Promise<boolean> {
  const row = await db.queryOne<{ count: number }>(
    `SELECT COUNT(*) as count FROM newsletter_logs
     WHERE fingerprint = ? AND created_at > datetime('now', '-5 minutes')`,
    [fingerprint]
  );
  return (row?.count ?? 0) > 2;
}

async function logSubscriptionAttempt(
  db: ReturnType<typeof getDB>,
  email: string,
  fingerprint: string
): Promise<void> {
  await db.insert('newsletter_logs', {
    id: generateId(),
    email,
    fingerprint,
    created_at: new Date().toISOString(),
  });
}

newsletter.post('/subscribe', zValidator('json', SubscribeSchema), async (c) => {
  const db = getDB(c.env);
  const body = c.req.valid('json');
  const email = body.email.toLowerCase().trim();
  const fingerprint = getClientFingerprint(c);

  const rateLimited = await hasRecentSubscription(db, fingerprint);
  if (rateLimited) {
    throw new AppError('Rate limit exceeded. Try again later.', 'RATE_LIMITED', 429);
  }

  await logSubscriptionAttempt(db, email, fingerprint);

  try {
    await db.insert('newsletter_subscribers', {
      email,
      status: 'subscribed',
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.toLowerCase().includes('unique')) {
      return c.json(success({ email, status: 'already_subscribed' }));
    }
    throw new AppError('Failed to subscribe', 'SUBSCRIBE_ERROR', 500);
  }

  return c.json(success({ email, status: 'subscribed' }), 201);
});

export default newsletter;
