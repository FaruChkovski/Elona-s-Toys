import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'
import { updateProductSchema } from '@/lib/validation/inventory'
import { deriveStock } from '@/lib/inventory'
import { publishEvent } from '@/lib/realtime/publish'
import { notify } from '@/lib/notify'
import { softDelete } from '@/lib/soft-delete'
import { recordsEqual } from '@/lib/records'

/** Fields compared for no-op detection on product update. */
const PRODUCT_KEYS = [
  'id',
  'name',
  'nameAr',
  'price',
  'ageBracket',
  'category',
  'stock',
  'quantity',
  'reorderThreshold',
  'images',
  'description',
  'descriptionAr',
  'details',
  'isSpecial',
] as const

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product || product.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  return NextResponse.json(product)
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

  const parsed = updateProductSchema.safeParse(raw)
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

  const existing = await prisma.product.findUnique({ where: { id } })
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const quantity = input.quantity ?? existing.quantity
  const reorderThreshold = input.reorderThreshold ?? existing.reorderThreshold
  const stock = deriveStock(quantity, reorderThreshold, input.stock ?? existing.stock)

  const data: Record<string, unknown> = { ...input, quantity, reorderThreshold, stock }

  // No-op detection: compare the computed next row against the current row so a
  // repeated identical PUT returns the existing row without audit/event/notify.
  const next = { ...existing, ...data } as Record<string, unknown>
  if (recordsEqual(next, existing as unknown as Record<string, unknown>, PRODUCT_KEYS)) {
    return NextResponse.json(existing)
  }

  const actorId = auth.user.uid
  const product = await prisma.$transaction(async (tx) => {
    const updated = await tx.product.update({ where: { id }, data })
    await tx.auditLog.create({
      data: {
        actorId,
        action: 'update',
        entity: 'Product',
        entityId: id,
        diff: { before: existing, after: updated },
      },
    })
    return updated
  })

  await publishEvent('product.updated', product)

  if (product.quantity <= product.reorderThreshold || product.quantity === 0) {
    await notify({
      type: 'low-stock',
      title: 'Low stock',
      body: `${product.name} is at ${product.quantity} (threshold ${product.reorderThreshold}).`,
      entity: 'Product',
      entityId: product.id,
    })
  }

  return NextResponse.json(product)
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const existing = await prisma.product.findUnique({ where: { id } })
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const actorId = auth.user.uid
  await prisma.$transaction((tx) => softDelete(tx, 'Product', id, actorId))

  await publishEvent('product.deleted', { id })

  return NextResponse.json({ ok: true, id })
}