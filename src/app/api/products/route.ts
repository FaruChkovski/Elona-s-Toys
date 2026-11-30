import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/api-auth'

export async function GET() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(products)
}

export async function POST(req: Request) {
  const auth = await requireUser(req)
  if (!auth.ok) return auth.response

  const body = await req.json()
  const {
    id,
    name,
    nameAr,
    price,
    ageBracket,
    category,
    stock,
    images,
    description,
    descriptionAr,
    details,
    isSpecial,
  } = body

  if (!id || !name || price == null || !ageBracket || !category || !description) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const product = await prisma.product.create({
    data: {
      id,
      name,
      nameAr: nameAr ?? null,
      price,
      ageBracket,
      category,
      stock: stock ?? 'In Stock',
      images: images ?? [],
      description,
      descriptionAr: descriptionAr ?? null,
      details: details ?? null,
      isSpecial: isSpecial ?? false,
    },
  })

  return NextResponse.json(product, { status: 201 })
}
