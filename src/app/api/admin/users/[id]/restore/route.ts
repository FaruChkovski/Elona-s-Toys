import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'
import { restore } from '@/lib/soft-delete'
import { publishEvent } from '@/lib/realtime/publish'

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
} as const

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const existing = await prisma.user.findUnique({
    where: { id },
    select: { ...SAFE_USER_SELECT, deletedAt: true },
  })
  if (!existing) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  if (!existing.deletedAt) {
    return NextResponse.json({
      id: existing.id,
      email: existing.email,
      name: existing.name,
      role: existing.role,
      createdAt: existing.createdAt,
    })
  }

  const actorId = auth.user.uid
  const user = await prisma.$transaction(async (tx) => {
    await restore(tx, 'User', id, actorId)
    return tx.user.findUnique({ where: { id }, select: SAFE_USER_SELECT })
  })

  await publishEvent('user.updated', user)

  return NextResponse.json(user)
}