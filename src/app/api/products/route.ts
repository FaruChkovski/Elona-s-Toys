import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'
import { createProductSchema } from '@/lib/validation/inventory'
import { deriveStock } from '@/lib/inventory'
import { publishEvent } from '@/lib/realtime/publish'
import { notify } from '@/lib/notify'
import { isUniqueConstraintError } from '@/lib/prisma-errors'

class DuplicateProductError extends Error {
  constructor() {
    super('A product with this id already exists.')
    this.name = 'DuplicateProductError'
  }
}

export async function GET() {
  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(products)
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

  const parsed = createProductSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }
  const input = parsed.data
  const actorId = auth.user.uid
  const stock = deriveStock(input.quantity, input.reorderThreshold, input.stock)

  const product = await prisma.$transaction(async (tx) => {
    let created
    try {
      created = await tx.product.create({
        data: {
          id: input.id,
          name: input.name,
          nameAr: input.nameAr ?? null,
          price: input.price,
          ageBracket: input.ageBracket,
          category: input.category,
          stock,
          quantity: input.quantity,
          reorderThreshold: input.reorderThreshold,
          images: (input.images ?? []) as object,
          description: input.description,
          descriptionAr: input.descriptionAr ?? null,
          details: input.details ?? null,
          isSpecial: input.isSpecial ?? false,
        },
      })
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new DuplicateProductError()
      }
      throw err
    }
    await tx.auditLog.create({
      data: {
        actorId,
        action: 'create',
        entity: 'Product',
        entityId: created.id,
        diff: { after: created },
      },
    })
    return created
  }).catch((err) => {
    if (err instanceof DuplicateProductError) return { error: err } as const
    throw err
  })

  if ('error' in product) {
    return NextResponse.json(
      { error: 'A product with this id already exists.' },
      { status: 409 },
    )
  }

  await publishEvent('product.created', product)

  if (product.quantity <= product.reorderThreshold || product.quantity === 0) {
    await notify({
      type: 'low-stock',
      title: 'Low stock',
      body: `${product.name} is at ${product.quantity} (threshold ${product.reorderThreshold}).`,
      entity: 'Product',
      entityId: product.id,
    })
  }

  return NextResponse.json(product, { status: 201 })
}