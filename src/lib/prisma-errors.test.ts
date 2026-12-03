import { describe, it, expect } from 'vitest'
import { isUniqueConstraintError } from '@/lib/prisma-errors'

describe('isUniqueConstraintError', () => {
  it('returns true for a Prisma P2002 error', () => {
    expect(isUniqueConstraintError({ code: 'P2002' })).toBe(true)
  })

  it('returns false for other Prisma errors', () => {
    expect(isUniqueConstraintError({ code: 'P2025' })).toBe(false)
  })

  it('returns false for non-objects and null', () => {
    expect(isUniqueConstraintError(null)).toBe(false)
    expect(isUniqueConstraintError(undefined)).toBe(false)
    expect(isUniqueConstraintError('P2002')).toBe(false)
    expect(isUniqueConstraintError(new Error('boom'))).toBe(false)
  })
})