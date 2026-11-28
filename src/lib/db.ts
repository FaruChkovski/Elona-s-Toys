import { Pool } from 'pg'

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: '***',
  database: 'elonas_toys',
})

export async function query(sql: string, params: any[] = []) {
  return pool.query(sql, params)
}

export { pool }
