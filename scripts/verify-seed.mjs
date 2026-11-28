import { Pool } from 'pg'
const pool = new Pool({ host: 'localhost', port: 5432, user: 'postgres', password: '***', database: 'elonas_toys' })
async function main() {
  const c = await pool.query('SELECT COUNT(*) FROM "Product"')
  console.log('Product count:', c.rows[0].count)
  const sample = await pool.query('SELECT id, name, price, category, "isSpecial" FROM "Product" LIMIT 3')
  console.table(sample.rows)
  await pool.end()
}
main().catch(e => { console.error(e); process.exit(1) })
