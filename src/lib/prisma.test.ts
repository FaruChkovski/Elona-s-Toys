/// <reference types="vitest/globals" />
import { Pool } from 'pg'

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: '***',
  database: 'elonas_toys',
})

it('connects to the database', async () => {
  const client = await pool.connect()
  expect(client).toBeDefined()
  client.release()
})

afterAll(async () => {
  await pool.end()
})
