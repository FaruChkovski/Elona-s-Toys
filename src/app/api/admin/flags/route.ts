import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/api-auth'

export async function GET(req: Request) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const flags = await prisma.featureFlag.findMany({
    orderBy: { updatedAt: 'desc' },
  })
  return NextResponse.json(flags)
}