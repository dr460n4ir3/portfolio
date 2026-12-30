import { Pool } from 'pg'

// Reads PGHOST, PGUSER, PGPASSWORD and so on from the environment
export const pool = new Pool()