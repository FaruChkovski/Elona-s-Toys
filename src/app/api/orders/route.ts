import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser, requireAdmin } from '@/lib/api-auth'
import { createOrderSchema } from '@/lib/validation/order'
import { assertOrderable, deriveStock } from '@/lib/inventory'
import { publishEvent } from '@/lib/realtime/publish'
import { notify } from '@/lib/notify'

/**
 * Typed error thrown inside the transaction so stock/pricing failures can be
 * mapped to an HTTP response *after* the transaction unwinds — never returned
 * from within `$transaction`.
 */
class OrderError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'OrderError'
  }
}

interface LowStockLine {
  id: string
  name: string
  quantity: number
  reorderThreshold: number
}

export async function POST(req: Request) {
  const auth = await requireUser(req)
  if (!auth.ok) return auth.response

  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createOrderSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const uid = auth.user.uid
  const userId = `firebase:${uid}`
  const tokenEmail = (auth.user as { email?: unknown }).email
  const email = typeof tokenEmail === 'string' ? tokenEmail : `${uid}@no-email.local`
  const actorId = uid

  const result = await prisma
    .$transaction(async (tx) => {
      await tx.user.upsert({
        where: { id: userId },
        update: { email },
        create: { id: userId, email },
      })

      let total = 0
      const lowStock: LowStockLine[] = []
      const lines: { productId: string; quantity: number; price: number }[] = []

      for (const item of parsed.data.items) {
        const product = await tx.product.findUnique({ where: { id: item.id } })
        if (!product) {
          throw new OrderError(400, `Unknown product: ${item.id}`)
        }
        if (!assertOrderable(product)) {
          throw new OrderError(
            409,
            `“${product.name}” is out of stock or below the reorder threshold.`,
          )
        }
        if (item.qty > product.quantity) {
          throw new OrderError(
            409,
            `Only ${product.quantity} of “${product.name}” available.`,
          )
        }

        const newQty = product.quantity - item.qty
        const stock = deriveStock(newQty, product.reorderThreshold, product.stock)

        await tx.product.update({
          where: { id: product.id },
          data: { quantity: { decrement: item.qty }, stock },
        })

        total += product.price * item.qty
        lines.push({ productId: product.id, quantity: item.qty, price: product.price })

        if (newQty <= product.reorderThreshold || newQty === 0) {
          lowStock.push({
            id: product.id,
            name: product.name,
            quantity: newQty,
            reorderThreshold: product.reorderThreshold,
          })
        }
      }

      const order = await tx.order.create({
        data: {
          userId,
          total,
          status: 'pending',
          items: { create: lines },
        },
        select: { id: true, total: true, status: true },
      })

      await tx.auditLog.create({
        data: {
          actorId,
          action: 'order.create',
          entity: 'Order',
          entityId: order.id,
          diff: { after: { ...order, items: lines } },
        },
      })

      return { order, lowStock }
    })
    .catch((err) => {
      if (err instanceof OrderError) {
        return { error: err } as const
      }
      // Unexpected failure (DB/connection/schema). Log the real cause for the
      // server terminal, but return a generic message to the client.
      console.error('[POST /api/orders] order transaction failed:', err)
      return { error: new OrderError(500, 'Could not place your order. Please try again.') } as const
    })

  if ('error' in result) {
    return NextResponse.json({ error: result.error.message }, { status: result.error.status })
  }

  const { order, lowStock } = result

  await publishEvent('order.created', order)

  for (const p of lowStock) {
    await notify({
      type: 'low-stock',
      title: 'Low stock',
      body: `${p.name} is at ${p.quantity} (threshold ${p.reorderThreshold}).`,
      entity: 'Product',
      entityId: p.id,
    })
  }

  return NextResponse.json(
    { orderId: order.id, total: order.total, status: order.status },
    { status: 201 },
  )
}

export async function GET(req: Request) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const orders = await prisma.order.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'desc' },
    include: { items: true },
  })
  return NextResponse.json(orders)
}