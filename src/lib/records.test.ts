import { describe, it, expect } from 'vitest'
import { recordsEqual } from '@/lib/records'

const KEYS = ['a', 'b', 'c', 'd'] as const

describe('recordsEqual', () => {
  it('returns true when all compared fields are equal', () => {
    const a = { a: 1, b: 'x', c: true, d: [1, 2] }
    const b = { a: 1, b: 'x', c: true, d: [1, 2] }
    expect(recordsEqual(a, b, KEYS)).toBe(true)
  })

  it('detects a changed number', () => {
    const a = { a: 1, b: 'x', c: true, d: [] }
    const b = { a: 2, b: 'x', c: true, d: [] }
    expect(recordsEqual(a, b, KEYS)).toBe(false)
  })

  it('detects a changed string', () => {
    const a = { a: 1, b: 'x', c: true, d: [] }
    const b = { a: 1, b: 'y', c: true, d: [] }
    expect(recordsEqual(a, b, KEYS)).toBe(false)
  })

  it('detects a changed boolean', () => {
    const a = { a: 1, b: 'x', c: true, d: [] }
    const b = { a: 1, b: 'x', c: false, d: [] }
    expect(recordsEqual(a, b, KEYS)).toBe(false)
  })

  it('compares arrays/JSON structurally', () => {
    const a = { a: 1, b: 'x', c: true, d: [{ url: 'p' }] }
    const b = { a: 1, b: 'x', c: true, d: [{ url: 'p' }] }
    expect(recordsEqual(a, b, KEYS)).toBe(true)
    const c = { a: 1, b: 'x', c: true, d: [{ url: 'q' }] }
    expect(recordsEqual(a, c, KEYS)).toBe(false)
  })

  it('ignores fields not in the key set', () => {
    const a = { a: 1, extra: 'one' }
    const b = { a: 1, extra: 'two' }
    expect(recordsEqual(a, b, ['a'])).toBe(true)
  })

  it('treats null vs undefined as different', () => {
    const a = { a: null }
    const b = { a: undefined }
    expect(recordsEqual(a, b, ['a'])).toBe(false)
  })
})