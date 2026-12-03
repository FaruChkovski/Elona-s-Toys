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
  const existing = await prisma.product.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  if (!existing.deletedAt) {
    return NextResponse.json(existing)
  }

  const actorId = auth.user.uid
  const product = await prisma.$transaction(async (tx) => {
    await restore(tx, 'Product', id, actorId)
    return tx.product.findUnique({ where: { id } })
  })

  await publishEvent('product.updated', product)

  return NextResponse.json(product)
}