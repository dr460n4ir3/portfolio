-- Invitation links: 'member' for interviewers, 'client' for clients
CREATE TABLE IF NOT EXISTS access_links (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  role       TEXT NOT NULL CHECK (role IN ('member', 'client')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked    BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Which link each upload came from (empty means the admin)
ALTER TABLE uploads ADD COLUMN IF NOT EXISTS link_id INTEGER REFERENCES access_links(id);
ALTER TABLE uploads ADD COLUMN IF NOT EXISTS file_extension TEXT;
