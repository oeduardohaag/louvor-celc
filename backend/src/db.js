import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg
if (!process.env.DATABASE_URL) throw new Error('Defina DATABASE_URL no arquivo backend/.env.')

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
})

pool.on('error', error => console.error('Falha em conexão PostgreSQL ociosa:', error.message))

export function query(text, params) {
  return pool.query(text, params)
}
