import dotenv from 'dotenv'
import { existsSync } from 'node:fs'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// .env.local wins over .env; an exported shell variable wins over both.
if (existsSync('.env.local')) dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

// Usage: node scripts/grant-admin.mjs <uid|email>
const target = process.argv[2]
if (!target) {
  console.error('Usage: node scripts/grant-admin.mjs <uid|email>')
  process.exit(1)
}

function serviceAccountFromEnv() {
  const blob = process.env.FIREBASE_SERVICE_ACCOUNT
  if (blob) return JSON.parse(blob)
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY
  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey: privateKey.replace(/\\n/g, '\n') }
  }
  return null
}

const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set. Put the direct postgresql:// URL in .env or .env.local.')
  process.exit(1)
}

const sa = serviceAccountFromEnv()
if (!sa) {
  console.error('Firebase Admin is not configured. Set FIREBASE_SERVICE_ACCOUNT or the discrete FIREBASE_ADMIN_* vars.')
  process.exit(1)
}

const app = getApps()[0] ?? initializeApp({ credential: cert(sa) })
const auth = getAuth(app)
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) })

async function main() {
  // Resolve a uid from either a uid or an email address.
  let userRecord
  if (target.includes('@')) {
    userRecord = await auth.getUserByEmail(target)
  } else {
    userRecord = await auth.getUser(target)
  }
  const uid = userRecord.uid
  const email = userRecord.email ?? `${uid}@no-email.local`

  // 1) Set the Firebase custom claim so requireAdmin's claim check passes.
  await auth.setCustomUserClaims(uid, { role: 'admin' })

  // 2) Upsert the DB User row with the ADMIN role. The id is deterministic
  //    (`firebase:<uid>`) so requireAdmin can cross-check without a lookup table.
  await prisma.user.upsert({
    where: { id: `firebase:${uid}` },
    update: { role: 'ADMIN', email },
    create: { id: `firebase:${uid}`, email, role: 'ADMIN' },
  })

  console.log(`Granted admin to ${email} (uid ${uid}).`)
  console.log('The user must sign out and back in (or refresh their ID token) for the new claim to take effect.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })