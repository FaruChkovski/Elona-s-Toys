import { query } from '@/lib/db'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const res = await query('SELECT * FROM "Product" WHERE id = $1', [id])
  if (res.rows.length === 0) {
    return Response.json({ error: 'not found' }, { status: 404 })
  }
  return Response.json(res.rows[0])
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()

  const fields: string[] = []
  const values: any[] = []
  let idx = 1

  const allowed = [
    'name', 'nameAr', 'price', 'ageBracket', 'category', 'stock',
    'images', 'description', 'descriptionAr', 'details', 'isSpecial',
  ]

  for (const key of allowed) {
    if (key in body) {
      fields.push(`${key} = $${idx++}`)
      const val = body[key]
      values.push(typeof val === 'object' ? JSON.stringify(val) : val)
    }
  }

  if (fields.length === 0) {
    return Response.json({ error: 'No fields to update' }, { status: 400 })
  }

  values.push(id)
  const sql = `UPDATE "Product" SET ${fields.join(', ')}, "updatedAt" = NOW() WHERE id = $${idx} RETURNING *`

  const res = await query(sql, values)
  if (res.rows.length === 0) {
    return Response.json({ error: 'not found' }, { status: 404 })
  }
  return Response.json(res.rows[0])
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const res = await query('DELETE FROM "Product" WHERE id = $1 RETURNING id', [id])
  if (res.rows.length === 0) {
    return Response.json({ error: 'not found' }, { status: 404 })
  }
  return Response.json({ ok: true })
}
