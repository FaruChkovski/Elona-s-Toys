"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { apiFetch } from "@/components/admin/api-client"
import { useLiveEvents } from "@/components/admin/use-live-events"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { getIdToken } from "@/lib/auth"

export interface AdminProduct {
  id: string
  name: string
  price: number
  category: string
  ageBracket: string
  stock: string
  quantity: number
  reorderThreshold: number
  isSpecial: boolean
}

type Draft = {
  id: string
  name: string
  price: number
  ageBracket: string
  category: string
  description: string
  quantity: number
  reorderThreshold: number
  isSpecial: boolean
}

const emptyDraft: Draft = {
  id: "",
  name: "",
  price: 0,
  ageBracket: "",
  category: "",
  description: "",
  quantity: 0,
  reorderThreshold: 0,
  isSpecial: false,
}

function stockVariant(p: AdminProduct) {
  if (p.quantity <= 0) return "destructive" as const
  if (p.quantity <= p.reorderThreshold) return "outline" as const
  return "default" as const
}

export function InventoryManager({ initial }: { initial: AdminProduct[] }) {
  const [products, setProducts] = useState(initial)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null)
  const [deleting, setDeleting] = useState(false)

  const refresh = useCallback(async () => {
    const res = await apiFetch("/api/products")
    if (res.ok) setProducts(await res.json())
  }, [])

  useLiveEvents({
    getToken: () => getIdToken(true),
    onEvent: (event) => {
      if (
        event.type === "product.created" ||
        event.type === "product.updated" ||
        event.type === "product.deleted" ||
        event.type === "order.created" ||
        event.type === "order.updated" ||
        event.type === "order.cancelled"
      ) {
        void refresh()
      }
    },
  })

  function openCreate() {
    setEditing(null)
    setDraft(emptyDraft)
    setError(null)
    setSuccess(null)
    setOpen(true)
  }

  function openEdit(p: AdminProduct) {
    setEditing(p.id)
    setDraft({
      id: p.id,
      name: p.name,
      price: p.price,
      ageBracket: p.ageBracket,
      category: p.category,
      description: "",
      quantity: p.quantity,
      reorderThreshold: p.reorderThreshold,
      isSpecial: p.isSpecial,
    })
    setError(null)
    setSuccess(null)
    setOpen(true)
  }

  async function save() {
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      const body = { ...draft, images: [] }
      const res = editing
        ? await apiFetch(`/api/products/${editing}`, {
            method: "PUT",
            body: JSON.stringify(body),
          })
        : await apiFetch("/api/products", {
            method: "POST",
            body: JSON.stringify(body),
          })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.error ?? "Save failed")
        return
      }
      setOpen(false)
      setSuccess(editing ? "Product updated." : "Product created.")
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await apiFetch(`/api/products/${deleteTarget.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.error ?? "Delete failed")
        return
      }
      setDeleteTarget(null)
      setSuccess("Product deleted.")
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        {success ? (
          <p className="text-sm text-[var(--success)]">{success}</p>
        ) : (
          <span />
        )}
        <Button size="sm" onClick={openCreate}>
          New product
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface)] text-left text-[var(--ink-muted)]">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Category</th>
              <th className="px-3 py-2">Price</th>
              <th className="px-3 py-2">Qty</th>
              <th className="px-3 py-2">Threshold</th>
              <th className="px-3 py-2">Stock</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2 font-medium text-[var(--ink)]">{p.name}</td>
                <td className="px-3 py-2 text-[var(--ink-muted)]">{p.category}</td>
                <td className="px-3 py-2">{p.price}</td>
                <td className="px-3 py-2">{p.quantity}</td>
                <td className="px-3 py-2">{p.reorderThreshold}</td>
                <td className="px-3 py-2">
                  <Badge variant={stockVariant(p)}>{p.stock}</Badge>
                </td>
                <td className="px-3 py-2">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(p)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(p)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit product" : "New product"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <label className="grid gap-1 text-sm">
              ID
              <Input
                value={draft.id}
                disabled={!!editing}
                onChange={(e) => setDraft({ ...draft, id: e.target.value })}
              />
            </label>
            <label className="grid gap-1 text-sm">
              Name
              <Input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 text-sm">
                Price
                <Input
                  type="number"
                  value={draft.price}
                  onChange={(e) =>
                    setDraft({ ...draft, price: Number(e.target.value) })
                  }
                />
              </label>
              <label className="grid gap-1 text-sm">
                Category
                <Input
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                />
              </label>
            </div>
            <label className="grid gap-1 text-sm">
              Age bracket
              <Input
                value={draft.ageBracket}
                onChange={(e) => setDraft({ ...draft, ageBracket: e.target.value })}
              />
            </label>
            <label className="grid gap-1 text-sm">
              Description
              <Input
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 text-sm">
                Quantity
                <Input
                  type="number"
                  value={draft.quantity}
                  onChange={(e) =>
                    setDraft({ ...draft, quantity: Number(e.target.value) })
                  }
                />
              </label>
              <label className="grid gap-1 text-sm">
                Reorder threshold
                <Input
                  type="number"
                  value={draft.reorderThreshold}
                  onChange={(e) =>
                    setDraft({ ...draft, reorderThreshold: Number(e.target.value) })
                  }
                />
              </label>
            </div>
            {error && <p className="text-sm text-[var(--sale-red)]">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete product"
        description={
          deleteTarget
            ? `“${deleteTarget.name}” will be hidden from the storefront and admin. You can restore it later.`
            : undefined
        }
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  )
}