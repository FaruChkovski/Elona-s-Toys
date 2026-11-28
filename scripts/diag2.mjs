import { Pool } from 'pg'

async function tryConn(password) {
  const pool = new Pool({ host: 'localhost', port: 5432, user: 'postgres', database: 'postgres', password })
  try {
    const client = await pool.connect()
    const res = await client.query('SELECT current_database(), current_user;')
    console.log('SUCCESS password=' + JSON.stringify(password) + ':', res.rows[0])
    client.release()
    await pool.end()
    return true
  } catch (e) {
    console.log('FAIL password=' + JSON.stringify(password) + ':', e.code, e.message.split('\n')[0])
    await pool.end()
    return false
  }
}

async function main() {
  for (const pw of ['postgres', 'password', 'root', 'admin', undefined, '']) {
    if (await tryConn(pw)) process.exit(0)
  }
  console.log('All attempts failed')
  process.exit(1)
}
main()
