import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/api-auth'
import { setFlagSchema } from '@/lib/validation/flags'
import { setFlag } from '@/lib/flags'

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { key } = await params

  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = setFlagSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }

  await setFlag(key, parsed.data.enabled, parsed.data.payload ?? null, auth.user.uid)

  return NextResponse.json({ key, enabled: parsed.data.enabled })
}