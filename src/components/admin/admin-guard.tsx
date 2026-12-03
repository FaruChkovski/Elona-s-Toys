"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { onAuthStateChanged, getIdToken } from "@/lib/auth"

/**
 * Client-side admin gate. Verifies the current user's ID token against the
 * server (`/api/admin/flags`) which runs `requireAdmin`; redirects to the
 * homepage when the token is missing or the caller is not an admin. Server
 * components under /admin still enforce authz on every mutation route.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [state, setState] = useState<"checking" | "ok" | "denied">("checking")

  useEffect(() => {
    let cancelled = false
    const unsub = onAuthStateChanged(async (user) => {
      if (!user) {
        if (!cancelled) router.replace("/")
        return
      }
      try {
        const token = await getIdToken(true)
        const res = await fetch("/api/admin/flags", {
          headers: token ? { authorization: `Bearer ${token}` } : {},
        })
        if (!cancelled) setState(res.ok ? "ok" : "denied")
        if (!res.ok && !cancelled) router.replace("/")
      } catch {
        if (!cancelled) router.replace("/")
      }
    })
    return () => {
      cancelled = true
      unsub()
    }
  }, [router])

  if (state !== "ok") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[var(--ink-muted)]">
        Checking admin access…
      </div>
    )
  }

  return <>{children}</>
}