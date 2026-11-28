import { query } from '@/lib/db'

export async function GET() {
  const res = await query('SELECT * FROM "Product" ORDER BY "createdAt" DESC')
  return Response.json(res.rows)
}

export async function POST(req: Request) {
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
    return Response.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const insertRes = await query(
    `INSERT INTO "Product" (id, name, "nameAr", price, "ageBracket", category, stock, images, description, "descriptionAr", details, "isSpecial")
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     RETURNING *`,
    [
      id,
      name,
      nameAr ?? null,
      price,
      ageBracket,
      category,
      stock ?? 'In Stock',
      JSON.stringify(images ?? []),
      description,
      descriptionAr ?? null,
      details ?? null,
      isSpecial ?? false,
    ]
  )

  return Response.json(insertRes.rows[0], { status: 201 })
}
