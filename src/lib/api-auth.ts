import 'server-only'
import { NextResponse } from 'next/server'
import type { DecodedIdToken } from 'firebase-admin/auth'
import { isFirebaseAdminConfigured, verifyIdToken } from '@/lib/firebase-admin'
import { prisma } from '@/lib/prisma'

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

/**
 * Verifies the caller is an authenticated admin. Runs `requireUser` first, then
 * requires the `role` custom claim to be `admin` AND cross-checks the database
 * `User.role` so a stale or forged claim cannot grant access on its own.
 *
 * The database check is keyed on the token `uid` mapped to a `User` row by a
 * deterministic id (`firebase:<uid>`) written by `scripts/grant-admin.mjs`.
 */
export async function requireAdmin(request: Request): Promise<AuthResult> {
  const auth = await requireUser(request)
  if (!auth.ok) return auth

  const claimRole = (auth.user as { role?: unknown }).role
  if (claimRole !== 'admin') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Admin access required.' }, { status: 403 }),
    }
  }

  // Note: intentionally NOT filtering `deletedAt` here — a soft-deleted admin
  // must still resolve so requireAdmin keeps working for that account.
  const dbUser = await prisma.user.findUnique({
    where: { id: `firebase:${auth.user.uid}` },
    select: { role: true },
  })

  if (!dbUser || dbUser.role !== 'ADMIN') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Admin access required.' }, { status: 403 }),
    }
  }

  return auth
}