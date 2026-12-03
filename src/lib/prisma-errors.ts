import 'server-only'

/**
 * Returns true when an unknown error is a Prisma unique-constraint violation
 * (`P2002`). Used to map duplicate create/update attempts to HTTP 409.
 */
export function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    (err as { code?: unknown }).code === 'P2002'
  )
}