import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'
import { updateUserSchema } from '@/lib/validation/user-admin'
import { isUniqueConstraintError } from '@/lib/prisma-errors'
import { softDelete } from '@/lib/soft-delete'
import { recordsEqual } from '@/lib/records'
import { publishEvent } from '@/lib/realtime/publish'

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
} as const

/** Fields compared for no-op detection on user update. */
const USER_KEYS = ['name', 'email', 'role'] as const

class DuplicateUserError extends Error {
  constructor() {
    super('A user with this email already exists.')
    this.name = 'DuplicateUserError'
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const user = await prisma.user.findUnique({
    where: { id },
    select: { ...SAFE_USER_SELECT, deletedAt: true },
  })
  if (!user || user.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  return NextResponse.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  })
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const selfId = `firebase:${auth.user.uid}`

  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = updateUserSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }
  const input = parsed.data
  if (Object.keys(input).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { id } })
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  // Guard: an admin cannot demote their own account.
  if (id === selfId && input.role && input.role !== 'ADMIN' && existing.role === 'ADMIN') {
    return NextResponse.json(
      { error: 'You cannot demote your own admin account.' },
      { status: 403 },
    )
  }

  const data: Record<string, unknown> = { ...input }

  // No-op detection (role changes are captured because `role` is in USER_KEYS).
  const next = { ...existing, ...data } as Record<string, unknown>
  if (recordsEqual(next, existing as unknown as Record<string, unknown>, USER_KEYS)) {
    return NextResponse.json(existing)
  }

  const actorId = auth.user.uid
  const result = await prisma
    .$transaction(async (tx) => {
      let updated
      try {
        updated = await tx.user.update({
          where: { id },
          data,
          select: SAFE_USER_SELECT,
        })
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          throw new DuplicateUserError()
        }
        throw err
      }
      await tx.auditLog.create({
        data: {
          actorId,
          action: 'update',
          entity: 'User',
          entityId: id,
          diff: { before: { name: existing.name, email: existing.email, role: existing.role }, after: updated },
        },
      })
      return updated
    })
    .catch((err) => {
      if (err instanceof DuplicateUserError) return { error: err } as const
      throw err
    })

  if ('error' in result) {
    return NextResponse.json({ error: result.error.message }, { status: 409 })
  }

  await publishEvent('user.updated', result)

  return NextResponse.json(result)
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const selfId = `firebase:${auth.user.uid}`
  if (id === selfId) {
    return NextResponse.json(
      { error: 'You cannot delete your own account.' },
      { status: 403 },
    )
  }

  const existing = await prisma.user.findUnique({ where: { id } })
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const actorId = auth.user.uid
  await prisma.$transaction((tx) => softDelete(tx, 'User', id, actorId))

  await publishEvent('user.deleted', { id })

  return NextResponse.json({ ok: true, id })
}