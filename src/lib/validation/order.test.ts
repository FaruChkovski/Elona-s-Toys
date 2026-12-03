/// <reference types="vitest/globals" />
import { describe, it, expect } from "vitest"
import { createOrderSchema } from "@/lib/validation/order"

describe("createOrderSchema", () => {
  const base = { items: [{ id: "p001", qty: 2 }] }

  it("accepts a valid payload", () => {
    expect(createOrderSchema.safeParse(base).success).toBe(true)
  })

  it("rejects an empty items array", () => {
    expect(createOrderSchema.safeParse({ items: [] }).success).toBe(false)
  })

  it("rejects a zero quantity", () => {
    expect(
      createOrderSchema.safeParse({ items: [{ id: "p001", qty: 0 }] }).success,
    ).toBe(false)
  })

  it("rejects a non-integer quantity", () => {
    expect(
      createOrderSchema.safeParse({ items: [{ id: "p001", qty: 1.5 }] }).success,
    ).toBe(false)
  })

  it("rejects an empty product id", () => {
    expect(
      createOrderSchema.safeParse({ items: [{ id: "", qty: 1 }] }).success,
    ).toBe(false)
  })

  it("rejects duplicate product ids", () => {
    expect(
      createOrderSchema.safeParse({
        items: [
          { id: "p001", qty: 1 },
          { id: "p001", qty: 2 },
        ],
      }).success,
    ).toBe(false)
  })
})