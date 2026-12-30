import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import { animals, findAnimal } from './animal';
import { checkImport, type Import } from './import';
import { pool } from './db';
import multer from 'multer';
import { rm } from 'node:fs/promises';
import { hasInjection, scanFile } from './scan';
import { extname } from 'node:path';
import cookieParser from 'cookie-parser';
import { authRoutes, requireRole, requireSignIn, type User } from './auth';
import { hireRoutes } from './hire';


const app: Express = express();
const port = 3000;
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use('/api/hire', hireRoutes); // public: anyone can send a request
app.use(['/api/jobs', '/api/uploads'], requireSignIn);
app.use('/api/jobs', requireRole('admin', 'member')); // clients only get uploads
app.set('trust proxy', 'loopback'); // behind nginx: see the visitor's real IP

// Allow the Vite dev server (default port 5173) to call this API from the browser.
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World!');
});

app.get('/api/animals', (req: Request, res: Response) => {
  res.json(animals);
});

app.get('/api/animals/:name', (req: Request, res: Response) => {
  const animal = findAnimal(String(req.params.name));
  if (!animal) {
    res.status(404).json({ error: `No animal found for "${req.params.name}"` });
    return;
  }
  res.json(animal);
});

app.post('/api/imports', express.json(), (req: Request, res: Response) => {
  const body = req.body as Partial<Import> | undefined;
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Send a JSON body' });
    return;
  }
  // Fill defaults so a missing field is rejected by the rules, not a crash.
  const candidate: Import = {
    title: '', dataType: 'txt', description: '', source: '',
    piiChecked: false, piiType: [], piiDescription: '',
    promptInjectionChecked: false, approved: false,
    ...body
  };
  const result = checkImport(candidate);
  if (!result.ok) {
    res.status(422).json({ accepted: false, reasons: result.reasons });
    return;
  }
  res.status(201).json({ accepted: true, import: result.import });
});

app.get('/api/jobs', async (req: Request, res: Response) => {
  const result = await pool.query('SELECT * FROM demo_jobs ORDER BY id');
  res.json(result.rows);
});

app.post('/api/jobs', express.json(), async (req: Request, res: Response) => {
  const { client_name, client_email, project_description } = req.body ?? {};

  if (!client_name || !client_email || !project_description) {
    res.status(400).json({ error: 'Name, email and project description are required' });
    return;
  }

  const result = await pool.query(
    `INSERT INTO demo_jobs (client_name, client_email, project_description)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [client_name, client_email, project_description]
  );
  res.status(201).json(result.rows[0]);
});

const statuses = ['pending', 'work-in-progress', 'completed-paid', 'canceled-not-paid'];

app.patch('/api/jobs/:id', express.json(), async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { status, project_description } = req.body ?? {};

  if (!Number.isInteger(id) || (status && !statuses.includes(status))) {
    res.status(400).json({ error: 'Bad id or status' });
    return;
  }

  const result = await pool.query(
    `UPDATE demo_jobs
     SET status = COALESCE($1, status),
         project_description = COALESCE($2, project_description)
     WHERE id = $3
     RETURNING *`,
    [status, project_description, id]   // sent separately from the SQL
  );

  if (result.rowCount === 0) {
    res.status(404).json({ error: 'Job not found' });
    return;
  }
  res.json(result.rows[0]);
});

app.delete('/api/jobs/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'Bad id' });
    return;
  }

  const result = await pool.query('DELETE FROM demo_jobs WHERE id = $1 RETURNING *', [id]);
  if (result.rowCount === 0) {
    res.status(404).json({ error: 'Job not found' });
    return;
  }
  res.status(200).json(result.rows[0]);
});

const upload = multer({
  dest: 'uploads/',                        // creates the folder for you
  limits: { fileSize: 5 * 1024 * 1024 },   // 5 MB
  fileFilter: (req, file, cb) => cb(null, /\.(pdf|txt|md)$/i.test(file.originalname)),
});

// The admin sees every upload; everyone else sees only their own
app.get('/api/uploads', async (req: Request, res: Response) => {
  const user = res.locals.user as User;
  const result = await pool.query(
    `SELECT id, client_name, upload_description, upload_title, status, upload_date FROM uploads
     WHERE $1::boolean OR link_id = $2 ORDER BY id`,
    [user.role === 'admin', user.linkId ?? null]
  );
  res.json(result.rows);
});

app.post('/api/uploads', upload.single('file'), async (req: Request, res: Response) => {
  const user = res.locals.user as User; // who uploaded comes from the sign-in, not the form
  const title = String(req.body?.upload_title ?? '').trim();
  const description = String(req.body?.upload_description ?? '').trim();

  if (!req.file || !title) {
    if (req.file) await rm(req.file.path, { force: true });
    res.status(400).json({ error: 'A title and a PDF, TXT or MD file are required' });
    return;
  }

  // Same checks for every file: anything that fails is deleted
  const reason = hasInjection(`${title}\n${description}`)
    ? 'the title or description contains instructions aimed at an AI system'
    : await scanFile(req.file.path, req.file.originalname);
  if (reason) {
    await rm(req.file.path, { force: true });
    console.warn(`Rejected upload from ${user.name} (${req.ip}): ${reason}`);
    res.status(422).json({ error: `File rejected and deleted: ${reason}` });
    return;
  }

  await pool.query(
    `INSERT INTO uploads (client_name, upload_description, upload_title, file_extension, stored_name, uploader_ip, link_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [user.name, description, title, extname(req.file.originalname).toLowerCase(), req.file.filename, req.ip, user.linkId ?? null]
  );
  res.status(201).json({ ok: true });
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});