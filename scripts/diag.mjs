import dotenv from 'dotenv'
dotenv.config()

import { Pool } from 'pg'

// Try with no password field at all (trust auth)
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  database: 'postgres',
  password: undefined,
})

async function main() {
  try {
    const client = await pool.connect()
    const res = await client.query('SELECT current_database(), current_user;')
    console.log('Connected:', res.rows[0])
    client.release()
  } catch (e) {
    console.log('Error:', e.code, e.message.split('\n')[0])
  }
  await pool.end()
}
main()
