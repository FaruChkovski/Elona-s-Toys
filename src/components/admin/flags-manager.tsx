"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { apiFetch } from "@/components/admin/api-client"

export interface FlagRow {
  key: string
  enabled: boolean
  updatedAt: string
}

export function FlagsManager({ initial }: { initial: FlagRow[] }) {
  const [flags, setFlags] = useState(initial)
  const [busy, setBusy] = useState<string | null>(null)

  async function toggle(key: string, enabled: boolean) {
    setBusy(key)
    try {
      const res = await apiFetch(`/api/admin/flags/${key}`, {
        method: "PUT",
        body: JSON.stringify({ enabled: !enabled }),
      })
      if (res.ok) {
        setFlags((prev) =>
          prev.map((f) => (f.key === key ? { ...f, enabled: !enabled } : f)),
        )
      }
    } finally {
      setBusy(null)
    }
  }

  if (flags.length === 0) {
    return (
      <p className="text-sm text-[var(--ink-muted)]">
        No flags yet. Set one via PUT /api/admin/flags/&lt;key&gt;.
      </p>
    )
  }

  return (
    <ul className="grid gap-3">
      {flags.map((f) => (
        <li
          key={f.key}
          className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-[var(--ink)]">{f.key}</span>
              <Badge variant={f.enabled ? "default" : "outline"}>
                {f.enabled ? "on" : "off"}
              </Badge>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              updated {new Date(f.updatedAt).toLocaleString()}
            </p>
          </div>
          <Button
            size="sm"
            variant={f.enabled ? "ghost" : "default"}
            disabled={busy === f.key}
            onClick={() => toggle(f.key, f.enabled)}
          >
            {f.enabled ? "Disable" : "Enable"}
          </Button>
        </li>
      ))}
    </ul>
  )
}