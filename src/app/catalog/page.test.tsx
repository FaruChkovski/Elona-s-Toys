/// <reference types="vitest/globals" />
import { Pool } from 'pg'

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: '***',
  database: 'elonas_toys',
})

it('catalog query returns products', async () => {
  const res = await pool.query('SELECT id, name FROM "Product" LIMIT 3')
  expect(res.rows.length).toBeGreaterThan(0)
  expect(res.rows[0].id).toBeDefined()
  expect(res.rows[0].name).toBeDefined()
})

afterAll(async () => {
  await pool.end()
})
