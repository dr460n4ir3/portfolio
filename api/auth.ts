import { createHash, timingSafeEqual } from 'node:crypto';
import { Router, json, type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';

const secret = process.env.JWT_SECRET!;
const adminPassword = process.env.ADMIN_PASSWORD!;
if (!secret || !adminPassword) throw new Error('Set JWT_SECRET and ADMIN_PASSWORD in .env');

const hash = (text: string) => createHash('sha256').update(text).digest();

// Runs before a protected route: only lets signed-in people through
export function requireSignIn(req: Request, res: Response, next: NextFunction) {
  try {
    res.locals.user = jwt.verify(req.cookies.session, secret);
    next();
  } catch {
    res.status(401).json({ error: 'Please sign in' });
  }
}

export const authRoutes = Router();

// At most 10 tries every 15 minutes, to slow down password guessing
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });

authRoutes.post('/login', limiter, json(), (req, res) => {
  const password = String(req.body?.password ?? '');

  if (!timingSafeEqual(hash(password), hash(adminPassword))) {
    res.status(401).json({ error: 'Wrong password' });
    return;
  }

  const token = jwt.sign({ name: 'admin', role: 'admin' }, secret, { expiresIn: '8h' });
  res.cookie('session', token, {
    httpOnly: true,                                  // page scripts can't read it
    sameSite: 'strict',                              // other sites can't use it
    secure: process.env.NODE_ENV === 'production',   // HTTPS only on the server
    maxAge: 8 * 60 * 60 * 1000,
  });
  res.json({ ok: true });
});

authRoutes.get('/me', requireSignIn, (req, res) => {
  res.json(res.locals.user);
});

authRoutes.post('/logout', (req, res) => {
  res.clearCookie('session');
  res.json({ ok: true });
});