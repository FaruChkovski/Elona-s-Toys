import { z } from 'zod'

const orderItemSchema = z.object({
  id: z.string().min(1, 'id is required'),
  qty: z.number().int().min(1, 'qty must be a positive integer'),
})

/**
 * Payload for POST /api/orders. The cart sends only `{ id, qty }` per line;
 * prices are always recomputed from the database server-side. A non-empty list
 * with unique product ids is required so a line can never be silently dropped.
 */
export const createOrderSchema = z
  .object({
    items: z.array(orderItemSchema).min(1, 'at least one item is required'),
  })
  .refine((data) => new Set(data.items.map((i) => i.id)).size === data.items.length, {
    message: 'duplicate product ids are not allowed',
    path: ['items'],
  })

export type CreateOrderInput = z.infer<typeof createOrderSchema>