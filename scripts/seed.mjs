import dotenv from 'dotenv'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// .env.local wins over .env; an exported shell variable wins over both.
if (existsSync('.env.local')) dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set. Put the remote Prisma Postgres URL in .env or .env.local.')
  process.exit(1)
}
if (DATABASE_URL.startsWith('prisma+postgres://')) {
  console.error('This script needs the direct postgresql:// connection string, not the prisma+postgres:// accelerated URL.')
  console.error('Copy the direct DATABASE_URL from the Prisma Postgres / Vercel database settings.')
  process.exit(1)
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const products = JSON.parse(readFileSync(path.join(root, 'prisma', 'products.json'), 'utf8'))

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) })

// Derive numeric inventory from the legacy free-form stock string so the seed
// stays consistent with the new quantity/reorderThreshold columns.
function numericStock(stock) {
  const s = (stock ?? '').toLowerCase()
  if (s.includes('out')) return { quantity: 0, reorderThreshold: 2 }
  if (s.includes('low')) return { quantity: 2, reorderThreshold: 2 }
  return { quantity: 10, reorderThreshold: 2 }
}

async function main() {
  const specialOffers = products.store?.specialOffers ?? []
  for (const p of products.products) {
    const inv = numericStock(p.stock)
    const base = {
      name: p.name,
      nameAr: p.nameAr ?? null,
      price: p.price,
      ageBracket: p.ageBracket,
      category: p.category,
      stock: p.stock,
      quantity: inv.quantity,
      reorderThreshold: inv.reorderThreshold,
      images: p.images,
      description: p.description,
      descriptionAr: p.descriptionAr ?? null,
      details: p.details ?? null,
      isSpecial: specialOffers.includes(p.id),
    }
    await prisma.product.upsert({
      where: { id: p.id },
      update: base,
      create: { id: p.id, ...base },
    })
  }
  console.log('Seeded products:', await prisma.product.count())
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
