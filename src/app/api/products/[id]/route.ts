import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/api-auth'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  return NextResponse.json(product)
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const body = await req.json()

  const allowed = [
    'name', 'nameAr', 'price', 'ageBracket', 'category', 'stock',
    'images', 'description', 'descriptionAr', 'details', 'isSpecial',
  ]

  const data: Record<string, unknown> = {}
  for (const key of allowed) {
    if (key in body) {
      data[key] = body[key]
    }
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }

  const product = await prisma.product.update({
    where: { id },
    data,
  })

  return NextResponse.json(product)
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser(req)
  if (!auth.ok) return auth.response

  const { id } = await params
  const product = await prisma.product.delete({ where: { id } })
  if (!product) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }
  return NextResponse.json({ ok: true })
}
