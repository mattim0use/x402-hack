import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Build pool config, only include password if it's set
const poolConfig: any = {
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  user: process.env.POSTGRES_USER || 'boredfi_user',
  database: process.env.POSTGRES_DB || 'boredfi',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

// Only add password if it exists and is not empty
if (process.env.POSTGRES_PASSWORD && process.env.POSTGRES_PASSWORD.trim() !== '') {
  poolConfig.password = process.env.POSTGRES_PASSWORD;
}

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
  process.exit(-1);
});

export const query = async (text: string, params?: any[]) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

export const getClient = async () => {
  const client = await pool.connect();
  return client;
};

export default pool;

