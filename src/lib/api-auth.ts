import 'server-only'
import { NextResponse } from 'next/server'
import type { DecodedIdToken } from 'firebase-admin/auth'
import { isFirebaseAdminConfigured, verifyIdToken } from '@/lib/firebase-admin'

export type AuthResult =
  | { ok: true; user: DecodedIdToken }
  | { ok: false; response: NextResponse }

/**
 * Extracts a bearer token from the `Authorization` header.
 * Returns null when the header is missing or not a `Bearer <token>` value.
 */
function bearerToken(request: Request): string | null {
  const header = request.headers.get('authorization') ?? request.headers.get('Authorization')
  if (!header) return null
  const [scheme, token] = header.split(' ')
  if (!token || scheme?.toLowerCase() !== 'bearer') return null
  return token.trim() || null
}

/**
 * Verifies the caller's Firebase ID token. On success returns the decoded
 * token; on failure returns a ready-to-return 401 NextResponse explaining why.
 *
 * Route handlers should `const auth = await requireUser(req); if (!auth.ok) return auth.response`.
 */
export async function requireUser(request: Request): Promise<AuthResult> {
  if (!isFirebaseAdminConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Server authentication is not configured. Set the Firebase Admin credentials.' },
        { status: 500 },
      ),
    }
  }

  const token = bearerToken(request)
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    }
  }

  try {
    const user = await verifyIdToken(token)
    return { ok: true, user }
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Invalid or expired session.' }, { status: 401 }),
    }
  }
}