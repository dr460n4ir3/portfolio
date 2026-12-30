import { resolveMx } from 'node:dns/promises';
import { Router, json, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { pool } from './db';
import { hasInjection } from './scan';

// Checks the address looks right and its domain can receive mail.
// It does not prove the sender owns the address.
async function validEmail(email: string): Promise<boolean> {
  const match = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/.exec(email);
  if (!match) return false;
  try {
    const records = await resolveMx(match[1]!);
    return records.some((record) => record.exchange !== '' && record.exchange !== '.');
  } catch {
    return false;
  }
}

export const hireRoutes = Router();

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: { error: 'Too many requests. Please try again in an hour.' },
});

hireRoutes.post('/', limiter, json({ limit: '20kb' }), async (req: Request, res: Response) => {
  const field = (name: string) => String(req.body?.[name] ?? '').trim();
  const reject = (status: number, error: string) => {
    console.warn(`Rejected hire request from ${req.ip}: ${error}`);
    res.status(status).json({ error });
  };

  try {
    // A hidden box that people never see. Only bots fill it in.
    if (field('fax')) {
      res.status(201).json({ ok: true });
      return;
    }

    const name = field('client_name');
    const email = field('client_email');
    const description = field('project_description');
    const price = field('price_requested');

    if (!name || !email || !description) return reject(400, 'Name, email and project description are required');
    if (price && !/^\d{1,7}(\.\d{1,2})?$/.test(price)) return reject(400, 'Budget must be a number, such as 1500');
    if (!(await validEmail(email))) return reject(400, 'Please use a real email address');

    const allText = Object.values(req.body as Record<string, unknown>).join('\n');
    if (hasInjection(allText)) return reject(422, 'Your request contains instructions aimed at an AI system');

    await pool.query(
      `INSERT INTO jobs (client_name, company_name, client_email, client_phone, client_website,
                         project_description, timeline, price_requested, submitter_ip)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        name,
        field('company_name') || null,
        email,
        field('client_phone') || null,
        field('client_website') || null,
        description,
        field('timeline') || null,
        price || null,
        req.ip,
      ],
    );

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});
