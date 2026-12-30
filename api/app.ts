import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import { animals, findAnimal } from './animal';
import { checkImport, type Import } from './import';
import { pool } from './db';
import multer from 'multer';
import cookieParser from 'cookie-parser';
import { authRoutes, requireSignIn } from './auth';


const app: Express = express();
const port = 3000;
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use(['/api/jobs', '/api/uploads'], requireSignIn);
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

app.get('/api/uploads', async (req: Request, res: Response) => {
  const result = await pool.query(
    'SELECT id, client_name, upload_description, upload_title, status, upload_date FROM uploads ORDER BY id'
  );
  res.json(result.rows);
});

app.post('/api/uploads', upload.single('file'), async (req: Request, res: Response) => {
  const { client_name, upload_description } = req.body ?? {};
  if (!req.file || !client_name || !upload_description) {
    res.status(400).json({ error: 'Name, description and a PDF, TXT or MD file are required' });
    return;
  }
  await pool.query(
    'INSERT INTO uploads (client_name, upload_description, upload_title, stored_name) VALUES ($1, $2, $3, $4)',
    [client_name, upload_description, req.file.originalname, req.file.filename]
  );
  res.status(201).json({ ok: true });
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});