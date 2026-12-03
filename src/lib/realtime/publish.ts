import 'server-only'

export type RealtimeEventType =
  | 'product.created'
  | 'product.updated'
  | 'product.deleted'
  | 'order.created'
  | 'order.updated'
  | 'order.cancelled'
  | 'user.created'
  | 'user.updated'
  | 'user.deleted'
  | 'flag.updated'
  | 'notification.created'
  | 'notification.read'

export interface RealtimeEvent {
  type: RealtimeEventType
  payload: unknown
  at: number
}

/**
 * Publishes an event to the standalone realtime (ws) server's internal
 * `/publish` endpoint, which broadcasts it to connected admin dashboards.
 *
 * The ws server is a separate process; if it is not running or the shared
 * secret is unset, publishing is a no-op so the request path never fails
 * because realtime is down.
 */
export async function publishEvent(
  type: RealtimeEventType,
  payload: unknown,
): Promise<void> {
  const secret = process.env.WS_SHARED_SECRET
  const port = process.env.WS_PORT ?? '3001'
  const base = process.env.WS_PUBLISH_URL ?? `http://127.0.0.1:${port}`

  if (!secret) return

  const event: RealtimeEvent = { type, payload, at: Date.now() }

  try {
    await fetch(`${base}/publish`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-ws-secret': secret,
      },
      body: JSON.stringify(event),
    })
  } catch {
    // Realtime is best-effort; swallow connection errors.
  }
}