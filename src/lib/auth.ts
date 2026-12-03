import { createMiddleware } from 'hono/factory';
import { AppError } from './errors';
import type { Bindings, Variables } from './env';

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let equal = 0;
  for (let i = 0; i < a.length; i++) {
    equal |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return equal === 0;
}

export const requireAdminAuth = createMiddleware<
  { Bindings: Bindings; Variables: Variables }
>(async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Unauthorized', 'UNAUTHORIZED', 401);
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const adminKey = c.env.ADMIN_API_KEY;
  const testToken = c.env.ADMIN_TEST_TOKEN;

  if (!adminKey) {
    throw new AppError('Admin auth not configured', 'AUTH_NOT_CONFIGURED', 500);
  }

  if (testToken && timingSafeEqual(token, testToken)) {
    c.set('isTestAdmin', true);
    c.set('isAdmin', true);
    await next();
    return;
  }

  if (timingSafeEqual(token, adminKey)) {
    c.set('isAdmin', true);
    await next();
    return;
  }

  throw new AppError('Unauthorized', 'UNAUTHORIZED', 401);
});

export const requireRealAdmin = createMiddleware<
  { Bindings: Bindings; Variables: Variables }
>(async (c, next) => {
  if (!c.get('isAdmin') || c.get('isTestAdmin')) {
    throw new AppError('Forbidden', 'FORBIDDEN', 403);
  }
  await next();
});
