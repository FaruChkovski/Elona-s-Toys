/// <reference types="vitest/globals" />
import { describe, it, expect, vi, beforeEach } from "vitest"

const { findUnique, upsert, auditCreate, publishEvent } = vi.hoisted(() => ({
  findUnique: vi.fn(),
  upsert: vi.fn(),
  auditCreate: vi.fn(),
  publishEvent: vi.fn(),
}))

vi.mock("@/lib/prisma", () => ({
  prisma: {
    featureFlag: { findUnique, upsert },
    auditLog: { create: auditCreate },
    $transaction: (cb: (tx: unknown) => unknown) =>
      cb({ featureFlag: { upsert }, auditLog: { create: auditCreate } }),
  },
}))

vi.mock("@/lib/realtime/publish", () => ({ publishEvent }))

import { getFlag, setFlag, __clearFlagCache } from "@/lib/flags"

describe("flag cache", () => {
  beforeEach(() => {
    __clearFlagCache()
    findUnique.mockReset()
    upsert.mockReset()
    auditCreate.mockReset()
    publishEvent.mockReset()
    vi.useRealTimers()
  })

  it("caches a DB read within the TTL window", async () => {
    findUnique.mockResolvedValue({ key: "x", enabled: true, payload: null })
    const a = await getFlag("x")
    const b = await getFlag("x")
    expect(a.enabled).toBe(true)
    expect(b.enabled).toBe(true)
    expect(findUnique).toHaveBeenCalledTimes(1)
  })

  it("treats a missing flag as disabled", async () => {
    findUnique.mockResolvedValue(null)
    const r = await getFlag("missing")
    expect(r.enabled).toBe(false)
  })

  it("re-reads after the TTL expires", async () => {
    vi.useFakeTimers()
    findUnique.mockResolvedValue({ key: "x", enabled: false, payload: null })
    await getFlag("x")
    vi.advanceTimersByTime(6000)
    findUnique.mockResolvedValue({ key: "x", enabled: true, payload: null })
    const r = await getFlag("x")
    expect(r.enabled).toBe(true)
    expect(findUnique).toHaveBeenCalledTimes(2)
  })

  it("setFlag invalidates the cache and publishes an event", async () => {
    findUnique.mockResolvedValue({ key: "x", enabled: false, payload: null })
    await getFlag("x")
    upsert.mockResolvedValue({})
    auditCreate.mockResolvedValue({})
    await setFlag("x", true, { a: 1 }, "admin-1")
    expect(publishEvent).toHaveBeenCalledWith(
      "flag.updated",
      expect.objectContaining({ key: "x", enabled: true }),
    )
    findUnique.mockResolvedValue({ key: "x", enabled: true, payload: { a: 1 } })
    const r = await getFlag("x")
    expect(r.enabled).toBe(true)
  })
})