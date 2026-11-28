import dotenv from 'dotenv'
dotenv.config()

import { Pool } from 'pg'

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  database: 'elonas_toys',
})

async function main() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "User" (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT,
      image TEXT,
      "emailVerified" BOOLEAN NOT NULL DEFAULT FALSE,
      provider TEXT NOT NULL DEFAULT 'email',
      "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS "Product" (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      "nameAr" TEXT,
      price INTEGER NOT NULL,
      "ageBracket" TEXT NOT NULL,
      category TEXT NOT NULL,
      stock TEXT NOT NULL DEFAULT 'In Stock',
      images JSONB NOT NULL DEFAULT '[]',
      description TEXT NOT NULL DEFAULT '',
      "descriptionAr" TEXT,
      details TEXT,
      "isSpecial" BOOLEAN NOT NULL DEFAULT FALSE,
      "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS "Order" (
      id TEXT PRIMARY KEY,
      "userId" TEXT REFERENCES "User"(id),
      total INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
      items JSONB NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS "OrderItem" (
      id TEXT PRIMARY KEY,
      "orderId" TEXT NOT NULL REFERENCES "Order"(id) ON DELETE CASCADE,
      "productId" TEXT NOT NULL REFERENCES "Product"(id),
      product JSONB NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      price INTEGER NOT NULL DEFAULT 0
    );
  `)

  const tables = await pool.query(`
    SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name;
  `)
  console.log('Tables:', tables.rows.map(r => r.table_name).join(', '))
  await pool.end()
}

main().catch((e) => { console.error(e); process.exit(1) })
