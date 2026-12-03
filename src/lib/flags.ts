import 'server-only'
import { prisma } from '@/lib/prisma'
import { publishEvent } from '@/lib/realtime/publish'

const CACHE_TTL_MS = 5000

interface CacheEntry {
  enabled: boolean
  payload: unknown
  expiresAt: number
}

const cache = new Map<string, CacheEntry>()

/**
 * Reads a feature flag with a short in-memory TTL cache so server components can
 * check flags on every request without hammering the DB. A missing row is cached
 * as disabled for the TTL window.
 */
export async function getFlag(
  key: string,
): Promise<{ enabled: boolean; payload: unknown }> {
  const hit = cache.get(key)
  const now = Date.now()
  if (hit && hit.expiresAt > now) {
    return { enabled: hit.enabled, payload: hit.payload }
  }

  const row = await prisma.featureFlag.findUnique({ where: { key } })
  const entry: CacheEntry = {
    enabled: row?.enabled ?? false,
    payload: row?.payload ?? null,
    expiresAt: now + CACHE_TTL_MS,
  }
  cache.set(key, entry)
  return { enabled: entry.enabled, payload: entry.payload }
}

/**
 * Writes a flag to the DB, invalidates the cache entry immediately, and publishes
 * a realtime event so open dashboards update without a redeploy.
 */
export async function setFlag(
  key: string,
  enabled: boolean,
  payload: unknown,
  actorId: string | null,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.featureFlag.upsert({
      where: { key },
      update: { enabled, payload: (payload ?? null) as object, updatedBy: actorId },
      create: { key, enabled, payload: (payload ?? null) as object, updatedBy: actorId },
    })
    await tx.auditLog.create({
      data: {
        actorId,
        action: 'set-flag',
        entity: 'FeatureFlag',
        entityId: key,
        diff: { after: { key, enabled, payload: payload ?? null } },
      },
    })
  })

  cache.delete(key)
  await publishEvent('flag.updated', { key, enabled, payload: payload ?? null })
}

/** Test helper: clears the cache. Not used in request paths. */
export function __clearFlagCache(): void {
  cache.clear()
}