import dotenv from 'dotenv'
import { existsSync } from 'node:fs'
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

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) })

async function main() {
  const count = await prisma.product.count()
  console.log('Product count:', count)
  console.table(
    await prisma.product.findMany({
      select: { id: true, name: true, price: true, category: true, isSpecial: true },
      take: 5,
    }),
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
