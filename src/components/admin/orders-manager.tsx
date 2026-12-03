"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { apiFetch } from "@/components/admin/api-client"
import { useLiveEvents } from "@/components/admin/use-live-events"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { getIdToken } from "@/lib/auth"
import { ORDER_STATUSES, canTransition, type OrderStatus } from "@/lib/order-status"

export interface AdminOrderItem {
  id: string
  productId: string
  quantity: number
  price: number
}

export interface AdminOrderUser {
  id: string
  email: string
  name: string | null
}

export interface AdminOrder {
  id: string
  userId: string | null
  user: AdminOrderUser | null
  total: number
  status: string
  createdAt: string
  items: AdminOrderItem[]
}

function statusVariant(status: string) {
  if (status === "cancelled") return "destructive" as const
  if (status === "pending") return "outline" as const
  return "default" as const
}

export function OrdersManager({ initial }: { initial: AdminOrder[] }) {
  const [orders, setOrders] = useState(initial)
  const [showDeleted, setShowDeleted] = useState(false)
  const [selected, setSelected] = useState<AdminOrder | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminOrder | null>(null)
  const [deleting, setDeleting] = useState(false)

  const refresh = useCallback(async (deleted: boolean) => {
    const res = await apiFetch(`/api/admin/orders${deleted ? "?deleted=1" : ""}`)
    if (res.ok) setOrders(await res.json())
  }, [])

  useLiveEvents({
    getToken: () => getIdToken(true),
    onEvent: (event) => {
      if (
        event.type === "order.created" ||
        event.type === "order.updated" ||
        event.type === "order.cancelled"
      ) {
        void refresh(showDeleted)
      }
    },
  })

  async function toggleDeleted() {
    const next = !showDeleted
    setShowDeleted(next)
    await refresh(next)
  }

  async function changeStatus(order: AdminOrder, status: OrderStatus) {
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await apiFetch(`/api/admin/orders/${order.id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.error ?? "Update failed")
        return
      }
      const updated = await res.json()
      setSelected((prev) => (prev ? { ...prev, status: updated.status } : prev))
      setSuccess(`Order marked ${status}.`)
      await refresh(showDeleted)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed")
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await apiFetch(`/api/admin/orders/${deleteTarget.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.error ?? "Delete failed")
        return
      }
      setDeleteTarget(null)
      setSelected(null)
      setSuccess("Order deleted.")
      await refresh(showDeleted)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed")
    } finally {
      setDeleting(false)
    }
  }

  async function restoreOrder(order: AdminOrder) {
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await apiFetch(`/api/admin/orders/${order.id}/restore`, {
        method: "POST",
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.error ?? "Restore failed")
        return
      }
      setSuccess("Order restored.")
      await refresh(showDeleted)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Restore failed")
    } finally {
      setBusy(false)
    }
  }

  const isDeletedView = showDeleted
  const transitions =
    selected && !isDeletedView
      ? ORDER_STATUSES.filter(
          (s) => s !== selected.status && canTransition(selected.status as OrderStatus, s),
        )
      : []

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        {success ? (
          <p className="text-sm text-[var(--success)]">{success}</p>
        ) : (
          <span />
        )}
        <Button size="sm" variant="ghost" onClick={toggleDeleted}>
          {showDeleted ? "Hide deleted" : "Show deleted"}
        </Button>
      </div>

      {error && <p className="mb-3 text-sm text-[var(--sale-red)]">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface)] text-left text-[var(--ink-muted)]">
            <tr>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Customer</th>
              <th className="px-3 py-2">Total</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Created</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2 font-mono text-xs text-[var(--ink)]">
                  {o.id.slice(-8)}
                </td>
                <td className="px-3 py-2 text-[var(--ink-muted)]">
                  {o.user?.name ?? o.user?.email ?? "Guest"}
                </td>
                <td className="px-3 py-2">${o.total}</td>
                <td className="px-3 py-2">
                  <Badge variant={statusVariant(o.status)}>{o.status}</Badge>
                </td>
                <td className="px-3 py-2 text-[var(--ink-muted)]">
                  {new Date(o.createdAt).toLocaleDateString()}
                </td>
                <td className="px-3 py-2">
                  <div className="flex justify-end gap-2">
                    {isDeletedView ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => restoreOrder(o)}
                      >
                        Restore
                      </Button>
                    ) : (
                      <>
                        <Button size="sm" variant="ghost" onClick={() => setSelected(o)}>
                          View
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(o)}>
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-[var(--ink-muted)]">
                  No orders.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order {selected?.id.slice(-8)}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="grid gap-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[var(--ink-muted)]">Status</span>
                <Badge variant={statusVariant(selected.status)}>{selected.status}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--ink-muted)]">Customer</span>
                <span className="text-[var(--ink)]">
                  {selected.user?.name ?? selected.user?.email ?? "Guest"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--ink-muted)]">Total</span>
                <span className="text-[var(--ink)]">${selected.total}</span>
              </div>
              <div className="grid gap-1">
                <span className="text-[var(--ink-muted)]">Items</span>
                <ul className="grid gap-1">
                  {selected.items.map((it) => (
                    <li key={it.id} className="flex justify-between text-[var(--ink)]">
                      <span>
                        {it.productId.slice(-8)} × {it.quantity}
                      </span>
                      <span>${it.price * it.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {!isDeletedView && transitions.length > 0 && (
                <label className="grid gap-1">
                  <span className="text-[var(--ink-muted)]">Change status</span>
                  <Select
                    key={`${selected.id}:${selected.status}`}
                    onValueChange={(v) => changeStatus(selected, v as OrderStatus)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select new status" />
                    </SelectTrigger>
                    <SelectContent>
                      {transitions.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
              )}
              {error && <p className="text-sm text-[var(--sale-red)]">{error}</p>}
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Close
            </Button>
            {selected && !isDeletedView && (
              <Button
                variant="accent"
                onClick={() => setDeleteTarget(selected)}
                disabled={busy}
              >
                Delete
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete order"
        description={
          deleteTarget
            ? `Order ${deleteTarget.id.slice(-8)} will be hidden. You can restore it from “Show deleted”.`
            : undefined
        }
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  )
}