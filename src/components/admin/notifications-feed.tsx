"use client"

import { useState, useCallback } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLiveEvents } from "@/components/admin/use-live-events"
import { apiFetch } from "@/components/admin/api-client"
import { getIdToken } from "@/lib/auth"

export interface NotificationRow {
  id: string
  type: string
  title: string
  body: string
  entity: string | null
  entityId: string | null
  readAt: string | null
  createdAt: string
}

export function NotificationsFeed({ initial }: { initial: NotificationRow[] }) {
  const [items, setItems] = useState(initial)

  const load = useCallback(async () => {
    const res = await apiFetch("/api/admin/notifications")
    if (res.ok) setItems(await res.json())
  }, [])

  const { status } = useLiveEvents({
    getToken: () => getIdToken(true),
    onEvent: (event) => {
      if (
        event.type === "notification.created" ||
        event.type === "notification.read" ||
        event.type === "product.updated" ||
        event.type === "product.created" ||
        event.type === "order.created"
      ) {
        void load()
      }
    },
  })

  async function markRead(id: string) {
    const res = await apiFetch("/api/admin/notifications", {
      method: "POST",
      body: JSON.stringify({ id }),
    })
    if (res.ok) {
      setItems((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, readAt: new Date().toISOString() } : n,
        ),
      )
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 text-sm text-[var(--ink-muted)]">
        <span
          className={
            status === "open"
              ? "inline-block h-2 w-2 rounded-full bg-[var(--success)]"
              : "inline-block h-2 w-2 rounded-full bg-[var(--sale-red)]"
          }
        />
        {status === "open" ? "Live" : status === "connecting" ? "Connecting…" : "Offline"}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-[var(--ink-muted)]">No notifications yet.</p>
      ) : (
        <ul className="grid gap-3">
          {items.map((n) => (
            <li
              key={n.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[var(--ink)]">{n.title}</span>
                  <Badge variant={n.readAt ? "outline" : "default"}>
                    {n.readAt ? "read" : "new"}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">{n.body}</p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {!n.readAt && (
                <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>
                  Mark read
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}