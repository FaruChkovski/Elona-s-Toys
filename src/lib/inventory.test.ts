/// <reference types="vitest/globals" />
import { describe, it, expect } from "vitest"
import { deriveStock, assertOrderable } from "@/lib/inventory"

describe("deriveStock", () => {
  it("returns Out of Stock when quantity is zero", () => {
    expect(deriveStock(0, 2, "In Stock")).toBe("Out of Stock")
  })

  it("returns Low Stock when quantity is at or below threshold", () => {
    expect(deriveStock(2, 2)).toBe("Low Stock")
    expect(deriveStock(1, 2)).toBe("Low Stock")
  })

  it("keeps the provided string when above threshold", () => {
    expect(deriveStock(10, 2, "In Stock")).toBe("In Stock")
    expect(deriveStock(10, 2)).toBe("In Stock")
  })

  it("lets zero quantity override a provided string", () => {
    expect(deriveStock(0, 2, "In Stock")).toBe("Out of Stock")
  })
})

describe("assertOrderable", () => {
  it("blocks when quantity is zero", () => {
    expect(assertOrderable({ quantity: 0, reorderThreshold: 2 })).toBe(false)
  })

  it("blocks when quantity is at or below threshold", () => {
    expect(assertOrderable({ quantity: 2, reorderThreshold: 2 })).toBe(false)
    expect(assertOrderable({ quantity: 1, reorderThreshold: 2 })).toBe(false)
  })

  it("allows when quantity is strictly above threshold", () => {
    expect(assertOrderable({ quantity: 3, reorderThreshold: 2 })).toBe(true)
  })
})