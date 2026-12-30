-- Who sent each hire request, and who uploaded each file
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS submitter_ip TEXT;
ALTER TABLE uploads ADD COLUMN IF NOT EXISTS uploader_ip TEXT;
