import 'server-only'

/**
 * Derives the human-readable `stock` string from numeric inventory so the legacy
 * string column and the new numeric columns never drift. An explicitly provided
 * string is preserved unless it contradicts the numbers (0 qty always wins as
 * "Out of Stock").
 */
export function deriveStock(
  quantity: number,
  reorderThreshold: number,
  provided?: string,
): string {
  if (quantity <= 0) return 'Out of Stock'
  if (quantity <= reorderThreshold) return 'Low Stock'
  return provided ?? 'In Stock'
}

export interface OrderableProduct {
  quantity: number
  reorderThreshold: number
}

/**
 * Returns true when a product may be ordered. A product is orderable only when
 * quantity is positive AND strictly above its reorder threshold — at/below the
 * threshold it is flagged low-stock and blocked from ordering.
 */
export function assertOrderable(product: OrderableProduct): boolean {
  if (product.quantity <= 0) return false
  if (product.quantity <= product.reorderThreshold) return false
  return true
}