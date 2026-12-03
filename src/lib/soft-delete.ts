import 'server-only'
import type { Prisma } from '@prisma/client'

export type SoftDeleteEntity = 'Product' | 'Order' | 'User'

/**
 * Marks a row as deleted without removing it, and writes an audit entry. The
 * caller is responsible for running this inside a `prisma.$transaction` so the
 * column update and the audit row commit atomically.
 */
export async function softDelete(
  tx: Prisma.TransactionClient,
  entity: SoftDeleteEntity,
  id: string,
  actorId: string,
): Promise<void> {
  const deletedAt = new Date()
  switch (entity) {
    case 'Product':
      await tx.product.update({ where: { id }, data: { deletedAt, deletedBy: actorId } })
      break
    case 'Order':
      await tx.order.update({ where: { id }, data: { deletedAt, deletedBy: actorId } })
      break
    case 'User':
      await tx.user.update({ where: { id }, data: { deletedAt, deletedBy: actorId } })
      break
  }
  await tx.auditLog.create({
    data: {
      actorId,
      action: 'delete',
      entity,
      entityId: id,
      diff: { after: { deletedAt, deletedBy: actorId } },
    },
  })
}

/**
 * Clears the soft-delete columns for a previously deleted row and writes an
 * audit entry. Must run inside a `prisma.$transaction`.
 */
export async function restore(
  tx: Prisma.TransactionClient,
  entity: SoftDeleteEntity,
  id: string,
  actorId: string,
): Promise<void> {
  switch (entity) {
    case 'Product':
      await tx.product.update({ where: { id }, data: { deletedAt: null, deletedBy: null } })
      break
    case 'Order':
      await tx.order.update({ where: { id }, data: { deletedAt: null, deletedBy: null } })
      break
    case 'User':
      await tx.user.update({ where: { id }, data: { deletedAt: null, deletedBy: null } })
      break
  }
  await tx.auditLog.create({
    data: {
      actorId,
      action: 'restore',
      entity,
      entityId: id,
      diff: { after: { deletedAt: null, deletedBy: null } },
    },
  })
}