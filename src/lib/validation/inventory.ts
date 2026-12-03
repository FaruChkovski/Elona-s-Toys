import { z } from 'zod'

/**
 * Numeric inventory fields shared by create and update payloads. Integers only,
 * non-negative. `reorderThreshold` may exceed `quantity` (that just means the
 * product is already at/below threshold and should be flagged low-stock); a soft
 * warning is surfaced by the route, not a hard validation failure.
 */
export const inventoryFields = {
  quantity: z.number().int().min(0, 'quantity must be a non-negative integer'),
  reorderThreshold: z
    .number()
    .int()
    .min(0, 'reorderThreshold must be a non-negative integer'),
}

/** Full create payload for POST /api/products. */
export const createProductSchema = z.object({
  id: z.string().min(1, 'id is required'),
  name: z.string().min(1, 'name is required'),
  nameAr: z.string().optional(),
  price: z.number().int().min(0, 'price must be a non-negative integer'),
  ageBracket: z.string().min(1, 'ageBracket is required'),
  category: z.string().min(1, 'category is required'),
  stock: z.string().optional(),
  images: z.array(z.unknown()).optional(),
  description: z.string().min(1, 'description is required'),
  descriptionAr: z.string().optional(),
  details: z.string().optional(),
  isSpecial: z.boolean().optional(),
  ...inventoryFields,
})

/**
 * Partial update payload for PUT /api/products/[id]. Every field optional; at
 * least one must be present (enforced by the route via `.strict()` emptiness).
 */
export const updateProductSchema = z
  .object({
    name: z.string().min(1).optional(),
    nameAr: z.string().optional(),
    price: z.number().int().min(0).optional(),
    ageBracket: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    stock: z.string().optional(),
    images: z.array(z.unknown()).optional(),
    description: z.string().min(1).optional(),
    descriptionAr: z.string().optional(),
    details: z.string().optional(),
    isSpecial: z.boolean().optional(),
    ...inventoryFields,
  })
  .partial()

export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>