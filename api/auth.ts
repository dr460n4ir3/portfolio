import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { Router, json, type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { pool } from './db';

const secret = process.env.JWT_SECRET!;
const adminPassword = process.env.ADMIN_PASSWORD!;
if (!secret || !adminPassword) throw new Error('Set JWT_SECRET and ADMIN_PASSWORD in .env');

export type Role = 'admin' | 'member' | 'client';
export type User = { name: string; role: Role; linkId?: number };

const hash = (text: string) => createHash('sha256').update(text).digest();
const SESSION_MS = 8 * 60 * 60 * 1000;

function startSession(res: Response, user: User, ms: number) {
  const token = jwt.sign(user, secret, { expiresIn: Math.floor(ms / 1000) });
  res.cookie('session', token, {
    httpOnly: true,                                  // page scripts can't read it
    sameSite: 'strict',                              // other sites can't use it
    secure: process.env.NODE_ENV === 'production',   // HTTPS only on the server
    maxAge: ms,
  });
}

// Runs before a protected route: only lets signed-in people through
export async function requireSignIn(req: Request, res: Response, next: NextFunction) {
  let user: User;
  try {
    user = jwt.verify(req.cookies.session, secret) as User;
  } catch {
    res.status(401).json({ error: 'Please sign in' });
    return;
  }

  // Check invited people against the database, so cancelling a link works at once
  if (user.role !== 'admin') {
    const link = await pool.query(
      'SELECT 1 FROM access_links WHERE id = $1 AND NOT revoked AND expires_at > now()',
      [user.linkId],
    );
    if (link.rowCount === 0) {
      res.status(401).json({ error: 'Your access has ended' });
      return;
    }
  }

  res.locals.user = user;
  next();
}

// Use after requireSignIn to limit a route to certain kinds of user
export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (roles.includes((res.locals.user as User).role)) next();
    else res.status(403).json({ error: 'You do not have access to this' });
  };
}

export const authRoutes = Router();

// At most 10 tries every 15 minutes, to slow down guessing
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });

authRoutes.post('/login', limiter, json(), (req, res) => {
  const password = String(req.body?.password ?? '');

  if (!timingSafeEqual(hash(password), hash(adminPassword))) {
    res.status(401).json({ error: 'Wrong password' });
    return;
  }

  startSession(res, { name: 'admin', role: 'admin' }, SESSION_MS);
  res.json({ ok: true });
});

// Sign in with an invitation link
authRoutes.post('/link', limiter, json(), async (req, res) => {
  const found = await pool.query(
    'SELECT id, name, role, expires_at FROM access_links WHERE token_hash = $1 AND NOT revoked AND expires_at > now()',
    [hash(String(req.body?.token ?? '')).toString('hex')],
  );
  const link = found.rows[0];
  if (!link) {
    res.status(401).json({ error: 'This link has expired or was cancelled' });
    return;
  }

  const ms = Math.min(SESSION_MS, link.expires_at.getTime() - Date.now());
  startSession(res, { name: link.name, role: link.role, linkId: link.id }, ms);
  res.json({ ok: true });
});

// Only the admin can create, list and cancel links
const adminOnly = [requireSignIn, requireRole('admin')];

authRoutes.get('/links', adminOnly, async (req: Request, res: Response) => {
  const result = await pool.query(
    'SELECT id, name, email, role, expires_at, revoked FROM access_links ORDER BY id DESC',
  );
  res.json(result.rows);
});

authRoutes.post('/links', adminOnly, json(), async (req: Request, res: Response) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim();
  const role = req.body?.role;
  const days = Number(req.body?.days);

  if (!name || !email || !['member', 'client'].includes(role) || !Number.isInteger(days) || days < 1 || days > 90) {
    res.status(400).json({ error: 'Enter a name, email, type and 1 to 90 days' });
    return;
  }

  const token = randomBytes(32).toString('base64url');
  // Only a fingerprint is stored, so reading the database doesn't reveal working links
  await pool.query(
    `INSERT INTO access_links (name, email, role, token_hash, expires_at)
     VALUES ($1, $2, $3, $4, now() + make_interval(days => $5))`,
    [name, email, role, hash(token).toString('hex'), days],
  );
  res.status(201).json({ token });
});

authRoutes.delete('/links/:id', adminOnly, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'Bad id' });
    return;
  }
  await pool.query('UPDATE access_links SET revoked = true WHERE id = $1', [id]);
  res.status(204).end();
});

authRoutes.get('/me', requireSignIn, (req, res) => {
  res.json(res.locals.user);
});

authRoutes.post('/logout', (req, res) => {
  res.clearCookie('session');
  res.json({ ok: true });
});
