import { z } from 'zod'

export const setFlagSchema = z.object({
  enabled: z.boolean(),
  payload: z.unknown().optional(),
})

export type SetFlagInput = z.infer<typeof setFlagSchema>