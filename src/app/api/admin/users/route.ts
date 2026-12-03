import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'
import { createUserSchema } from '@/lib/validation/user-admin'
import { isUniqueConstraintError } from '@/lib/prisma-errors'
import { publishEvent } from '@/lib/realtime/publish'

/** Fields safe to expose to the admin UI — never image or auth secrets. */
const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
} as const

export async function GET(req: Request) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const showDeleted = new URL(req.url).searchParams.get('deleted') === '1'
  const users = await prisma.user.findMany({
    where: { deletedAt: showDeleted ? { not: null } : null },
    select: SAFE_USER_SELECT,
    orderBy: { createdAt: 'desc' },
    take: 100,
  })
  return NextResponse.json(users)
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createUserSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }
  const input = parsed.data
  const actorId = auth.user.uid

  const result = await prisma
    .$transaction(async (tx) => {
      let created
      try {
        created = await tx.user.create({
          data: {
            email: input.email,
            name: input.name ?? null,
            role: input.role,
          },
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
          action: 'create',
          entity: 'User',
          entityId: created.id,
          diff: { after: created },
        },
      })
      return created
    })
    .catch((err) => {
      if (err instanceof DuplicateUserError) return { error: err } as const
      throw err
    })

  if ('error' in result) {
    return NextResponse.json(
      { error: 'A user with this email already exists.' },
      { status: 409 },
    )
  }

  await publishEvent('user.created', result)

  return NextResponse.json(result, { status: 201 })
}

class DuplicateUserError extends Error {
  constructor() {
    super('A user with this email already exists.')
    this.name = 'DuplicateUserError'
  }
}