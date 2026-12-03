import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'
import { restore } from '@/lib/soft-delete'
import { publishEvent } from '@/lib/realtime/publish'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const existing = await prisma.order.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  if (!existing.deletedAt) {
    return NextResponse.json(existing)
  }

  const actorId = auth.user.uid
  const order = await prisma.$transaction(async (tx) => {
    await restore(tx, 'Order', id, actorId)
    return tx.order.findUnique({ where: { id } })
  })

  await publishEvent('order.updated', order)

  return NextResponse.json(order)
}