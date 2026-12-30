CREATE TABLE uploads (
  id                 INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_name        TEXT NOT NULL,
  upload_description TEXT NOT NULL,
  upload_title      TEXT NOT NULL,
  stored_name        TEXT NOT NULL,
  status             TEXT NOT NULL DEFAULT 'unapproved-pending'
                     CHECK (status IN ('approved', 'unapproved-pending', 'unapproved-rejected', 'removed')),
  upload_date        TIMESTAMPTZ NOT NULL DEFAULT now()
);