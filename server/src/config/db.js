import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost')
    ? false
    : { rejectUnauthorized: false },
});

export async function ensureLeaveTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS leave_requests (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      employee_name VARCHAR(150) NOT NULL,
      request_type VARCHAR(60) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      from_date DATE NOT NULL,
      to_date DATE NOT NULL,
      raw_keywords TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      admin_remark TEXT,
      reviewed_by VARCHAR(150),
      reviewed_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_leave_requests_employee
    ON leave_requests(employee_id);
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_leave_requests_status
    ON leave_requests(status);
  `);
}