import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'
import { updateOrderStatusSchema } from '@/lib/validation/order-admin'
import { canTransition, isOrderStatus } from '@/lib/order-status'
import { softDelete } from '@/lib/soft-delete'
import { publishEvent } from '@/lib/realtime/publish'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, user: { select: { id: true, email: true, name: true } } },
  })
  if (!order || order.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  return NextResponse.json(order)
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params

  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = updateOrderStatusSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }
  const nextStatus = parsed.data.status

  const existing = await prisma.order.findUnique({ where: { id } })
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  // No-op: same status returns the existing row without audit/event.
  if (existing.status === nextStatus) {
    return NextResponse.json(existing)
  }

  if (!isOrderStatus(existing.status) || !canTransition(existing.status, nextStatus)) {
    return NextResponse.json(
      { error: `Cannot change status from ${existing.status} to ${nextStatus}.` },
      { status: 409 },
    )
  }

  const actorId = auth.user.uid
  const order = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({ where: { id }, data: { status: nextStatus } })
    await tx.auditLog.create({
      data: {
        actorId,
        action: 'update',
        entity: 'Order',
        entityId: id,
        diff: { before: { status: existing.status }, after: { status: nextStatus } },
      },
    })
    return updated
  })

  await publishEvent('order.updated', order)

  return NextResponse.json(order)
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const existing = await prisma.order.findUnique({ where: { id } })
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const actorId = auth.user.uid
  await prisma.$transaction((tx) => softDelete(tx, 'Order', id, actorId))

  await publishEvent('order.cancelled', { id })

  return NextResponse.json({ ok: true, id })
}