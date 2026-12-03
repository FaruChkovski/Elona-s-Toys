/**
 * Shallow equality over a fixed set of fields, used for no-op detection before
 * writing an audit row / emitting a realtime event. Numbers, strings and
 * booleans compare with `===`; objects and arrays (e.g. JSON columns) compare
 * via `JSON.stringify`.
 */
export function recordsEqual(
  a: Record<string, unknown>,
  b: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  for (const key of keys) {
    if (!valueEqual(a[key], b[key])) return false
  }
  return true
}

function valueEqual(x: unknown, y: unknown): boolean {
  if (x === y) return true
  if (
    typeof x === 'object' &&
    typeof y === 'object' &&
    x !== null &&
    y !== null
  ) {
    return JSON.stringify(x) === JSON.stringify(y)
  }
  return false
}