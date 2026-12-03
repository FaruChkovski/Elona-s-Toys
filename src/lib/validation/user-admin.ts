import { z } from 'zod'

const roleSchema = z.enum(['USER', 'ADMIN'])

/** Payload for POST /api/admin/users. `id` is DB-generated (cuid). */
export const createUserSchema = z.object({
  email: z.string().email('a valid email is required'),
  name: z.string().min(1).optional(),
  role: roleSchema.default('USER'),
})

/**
 * Partial update payload for PUT /api/admin/users/[id]. Every field optional;
 * at least one must be present (enforced by the route via emptiness check).
 */
export const updateUserSchema = z
  .object({
    email: z.string().email('a valid email is required').optional(),
    name: z.string().min(1).optional(),
    role: roleSchema.optional(),
  })
  .partial()

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>