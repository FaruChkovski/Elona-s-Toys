import dotenv from 'dotenv'
import { existsSync } from 'node:fs'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// .env.local wins over .env; an exported shell variable wins over both.
if (existsSync('.env.local')) dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set. Put the direct postgresql:// URL in .env or .env.local.')
  process.exit(1)
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) })

// Sensible defaults for the existing string-only stock rows. Idempotent: only
// touches rows that still sit at the schema defaults (0 / 0), so re-running is safe
// and never clobbers inventory an admin has since edited.
const DEFAULT_QUANTITY = 10
const DEFAULT_THRESHOLD = 2

async function main() {
  const result = await prisma.product.updateMany({
    where: { quantity: 0, reorderThreshold: 0 },
    data: { quantity: DEFAULT_QUANTITY, reorderThreshold: DEFAULT_THRESHOLD },
  })
  console.log(
    `Backfilled ${result.count} product(s) with quantity=${DEFAULT_QUANTITY}, reorderThreshold=${DEFAULT_THRESHOLD}.`,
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