/// <reference types="vitest/globals" />
import { Pool } from 'pg'

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: '***',
  database: 'elonas_toys',
})

it('has 21 seeded products', async () => {
  const res = await pool.query('SELECT COUNT(*) FROM "Product"')
  expect(Number(res.rows[0].count)).toBe(21)
})

afterAll(async () => {
  await pool.end()
})
