import { z } from 'zod'
import { ORDER_STATUSES } from '@/lib/order-status'

/** Payload for PUT /api/admin/orders/[id] — only a status change is allowed. */
export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
})

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>