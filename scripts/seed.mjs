import dotenv from 'dotenv'
dotenv.config()
import { readFileSync } from 'fs'
import { Pool } from 'pg'

const products = JSON.parse(readFileSync('D:/0x Vaults/products.json', 'utf8'))

const pool = new Pool({
  host: 'localhost', port: 5432, user: 'postgres', password: '***', database: 'elonas_toys'
})

async function main() {
  const store = products.store
  for (const p of products.products) {
    await pool.query(`
      INSERT INTO "Product" (id, name, "nameAr", price, "ageBracket", category, stock, images, description, "descriptionAr", details, "isSpecial")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      ON CONFLICT (id) DO NOTHING
    `, [
      p.id, p.name, p.nameAr ?? null, p.price, p.ageBracket, p.category, p.stock,
      JSON.stringify(p.images), p.description, p.descriptionAr ?? null, p.details ?? null,
      store.specialOffers?.includes(p.id) ?? false
    ])
  }
  const count = await pool.query('SELECT COUNT(*) FROM "Product"')
  console.log('Seeded products:', count.rows[0].count)
  await pool.end()
}

main().catch((e) => { console.error(e); process.exit(1) })
