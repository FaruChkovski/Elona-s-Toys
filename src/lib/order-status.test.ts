import { describe, it, expect } from 'vitest'
import { canTransition, isOrderStatus, ORDER_STATUSES } from '@/lib/order-status'

describe('order status machine', () => {
  it('recognises valid statuses', () => {
    for (const s of ORDER_STATUSES) {
      expect(isOrderStatus(s)).toBe(true)
    }
    expect(isOrderStatus('nope')).toBe(false)
    expect(isOrderStatus(undefined)).toBe(false)
  })

  it('allows the documented forward transitions', () => {
    expect(canTransition('pending', 'paid')).toBe(true)
    expect(canTransition('pending', 'shipped')).toBe(true)
    expect(canTransition('pending', 'cancelled')).toBe(true)
    expect(canTransition('paid', 'shipped')).toBe(true)
    expect(canTransition('paid', 'cancelled')).toBe(true)
    expect(canTransition('shipped', 'delivered')).toBe(true)
  })

  it('rejects illegal jumps', () => {
    expect(canTransition('pending', 'delivered')).toBe(false)
    expect(canTransition('shipped', 'paid')).toBe(false)
    expect(canTransition('delivered', 'shipped')).toBe(false)
    expect(canTransition('cancelled', 'pending')).toBe(false)
  })

  it('treats delivered and cancelled as terminal', () => {
    expect(canTransition('delivered', 'delivered')).toBe(false)
    expect(canTransition('cancelled', 'cancelled')).toBe(false)
  })
})