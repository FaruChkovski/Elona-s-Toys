import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'

export async function GET(req: Request) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const showDeleted = new URL(req.url).searchParams.get('deleted') === '1'
  const orders = await prisma.order.findMany({
    where: { deletedAt: showDeleted ? { not: null } : null },
    include: { items: true, user: { select: { id: true, email: true, name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  })
  return NextResponse.json(orders)
}