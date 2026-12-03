/// <reference types="vitest/globals" />
import { describe, it, expect } from "vitest"
import { createProductSchema, updateProductSchema } from "@/lib/validation/inventory"

describe("createProductSchema", () => {
  const base = {
    id: "p001",
    name: "Toy",
    price: 10,
    ageBracket: "3+",
    category: "toys",
    description: "A toy",
    quantity: 5,
    reorderThreshold: 2,
  }

  it("accepts a valid payload", () => {
    expect(createProductSchema.safeParse(base).success).toBe(true)
  })

  it("rejects negative quantity", () => {
    const r = createProductSchema.safeParse({ ...base, quantity: -1 })
    expect(r.success).toBe(false)
  })

  it("rejects non-integer quantity", () => {
    const r = createProductSchema.safeParse({ ...base, quantity: 1.5 })
    expect(r.success).toBe(false)
  })

  it("rejects a missing required field", () => {
    const r = createProductSchema.safeParse({ ...base, name: undefined })
    expect(r.success).toBe(false)
  })
})

describe("updateProductSchema", () => {
  it("accepts a partial payload", () => {
    expect(updateProductSchema.safeParse({ quantity: 3 }).success).toBe(true)
  })

  it("accepts an empty object (route rejects emptiness separately)", () => {
    expect(updateProductSchema.safeParse({}).success).toBe(true)
  })

  it("rejects a negative reorderThreshold", () => {
    expect(
      updateProductSchema.safeParse({ reorderThreshold: -1 }).success,
    ).toBe(false)
  })
})