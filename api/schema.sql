CREATE TABLE jobs (
  id                  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_name         TEXT NOT NULL,
  company_name        TEXT,
  client_email        TEXT NOT NULL,
  client_phone        TEXT,
  client_website      TEXT,
  project_description TEXT NOT NULL,
  timeline            TEXT,
  status              TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending', 'work-in-progress',
                                        'completed-paid', 'canceled-not-paid')),
  price_requested     NUMERIC(10,2),
  price_paid          NUMERIC(10,2),
  past_projects       TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Same columns, for made-up data that members can safely edit
CREATE TABLE demo_jobs (LIKE jobs INCLUDING ALL);

INSERT INTO demo_jobs (client_name, company_name, client_email, project_description, status, price_requested)
VALUES
  ('Ada Example', 'Example Bakery', 'ada@example.com', 'Online ordering page', 'pending', 800),
  ('Sam Sample', 'Sample Fitness', 'sam@example.com', 'Class booking site', 'work-in-progress', 1500);