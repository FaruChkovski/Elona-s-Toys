import 'server-only'
import {
  cert,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from 'firebase-admin/app'
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth'

/**
 * Builds a service account from env vars. Supports either a single JSON blob
 * (`FIREBASE_SERVICE_ACCOUNT`) or discrete fields. Returns null when neither
 * is fully configured, so callers can surface a clear "not set up" error.
 */
function serviceAccountFromEnv(): ServiceAccount | null {
  const blob = process.env.FIREBASE_SERVICE_ACCOUNT
  if (blob) {
    try {
      return JSON.parse(blob) as ServiceAccount
    } catch {
      throw new Error(
        'FIREBASE_SERVICE_ACCOUNT is not valid JSON. Paste the full service account JSON.',
      )
    }
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY

  if (projectId && clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      // Env files escape newlines as \n; restore them for the PEM block.
      privateKey: privateKey.replace(/\\n/g, '\n'),
    } as ServiceAccount
  }

  return null
}

let app: App | null = null

function adminApp(): App {
  if (app) return app

  const existing = getApps()
  if (existing.length > 0) {
    app = existing[0]
    return app
  }

  const serviceAccount = serviceAccountFromEnv()
  if (!serviceAccount) {
    throw new Error(
      'Firebase Admin is not configured. Set FIREBASE_SERVICE_ACCOUNT (or FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY) in .env.local.',
    )
  }

  app = initializeApp({ credential: cert(serviceAccount) })
  return app
}

export function isFirebaseAdminConfigured(): boolean {
  return (
    getApps().length > 0 ||
    Boolean(process.env.FIREBASE_SERVICE_ACCOUNT) ||
    Boolean(
      process.env.FIREBASE_ADMIN_PROJECT_ID &&
        process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
        process.env.FIREBASE_ADMIN_PRIVATE_KEY,
    )
  )
}

/**
 * Verifies a Firebase ID token (the JWT from the client SDK) and returns its
 * decoded claims. Throws if the token is missing, malformed, expired, or was
 * issued for a different project.
 */
export async function verifyIdToken(token: string): Promise<DecodedIdToken> {
  return getAuth(adminApp()).verifyIdToken(token, true)
}