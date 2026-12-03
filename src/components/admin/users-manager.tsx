"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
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
import { getIdToken, currentUser } from "@/lib/auth"

export interface AdminUser {
  id: string
  email: string
  name: string | null
  role: string
  createdAt: string
}

type Draft = {
  email: string
  name: string
  role: "USER" | "ADMIN"
}

const emptyDraft: Draft = { email: "", name: "", role: "USER" }

function selfId(): string | null {
  const user = currentUser()
  return user ? `firebase:${user.uid}` : null
}

export function UsersManager({ initial }: { initial: AdminUser[] }) {
  const [users, setUsers] = useState(initial)
  const [showDeleted, setShowDeleted] = useState(false)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null)
  const [deleting, setDeleting] = useState(false)

  const refresh = useCallback(async (deleted: boolean) => {
    const res = await apiFetch(`/api/admin/users${deleted ? "?deleted=1" : ""}`)
    if (res.ok) setUsers(await res.json())
  }, [])

  useLiveEvents({
    getToken: () => getIdToken(true),
    onEvent: (event) => {
      if (
        event.type === "user.created" ||
        event.type === "user.updated" ||
        event.type === "user.deleted"
      ) {
        void refresh(showDeleted)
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

  function openEdit(u: AdminUser) {
    setEditing(u.id)
    setDraft({ email: u.email, name: u.name ?? "", role: u.role === "ADMIN" ? "ADMIN" : "USER" })
    setError(null)
    setSuccess(null)
    setOpen(true)
  }

  async function save() {
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      const body = { ...draft, name: draft.name || undefined }
      const res = editing
        ? await apiFetch(`/api/admin/users/${editing}`, {
            method: "PUT",
            body: JSON.stringify(body),
          })
        : await apiFetch("/api/admin/users", {
            method: "POST",
            body: JSON.stringify(body),
          })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.error ?? "Save failed")
        return
      }
      setOpen(false)
      setSuccess(editing ? "User updated." : "User created.")
      await refresh(showDeleted)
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
      const res = await apiFetch(`/api/admin/users/${deleteTarget.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.error ?? "Delete failed")
        return
      }
      setDeleteTarget(null)
      setSuccess("User deleted.")
      await refresh(showDeleted)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed")
    } finally {
      setDeleting(false)
    }
  }

  async function restoreUser(u: AdminUser) {
    setError(null)
    setSuccess(null)
    try {
      const res = await apiFetch(`/api/admin/users/${u.id}/restore`, { method: "POST" })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.error ?? "Restore failed")
        return
      }
      setSuccess("User restored.")
      await refresh(showDeleted)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Restore failed")
    }
  }

  async function toggleDeleted() {
    const next = !showDeleted
    setShowDeleted(next)
    await refresh(next)
  }

  const myId = selfId()

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        {success ? (
          <p className="text-sm text-[var(--success)]">{success}</p>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={toggleDeleted}>
            {showDeleted ? "Hide deleted" : "Show deleted"}
          </Button>
          <Button size="sm" onClick={openCreate}>
            New user
          </Button>
        </div>
      </div>

      {error && <p className="mb-3 text-sm text-[var(--sale-red)]">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface)] text-left text-[var(--ink-muted)]">
            <tr>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Created</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === myId
              return (
                <tr key={u.id} className="border-t border-[var(--border)]">
                  <td className="px-3 py-2 font-medium text-[var(--ink)]">
                    {u.email}
                    {isSelf && (
                      <span className="ml-2 text-xs text-[var(--ink-muted)]">(you)</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-[var(--ink-muted)]">{u.name ?? "—"}</td>
                  <td className="px-3 py-2">
                    <Badge variant={u.role === "ADMIN" ? "default" : "outline"}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-[var(--ink-muted)]">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-2">
                      {showDeleted ? (
                        <Button size="sm" variant="ghost" onClick={() => restoreUser(u)}>
                          Restore
                        </Button>
                      ) : (
                        <>
                          <Button size="sm" variant="ghost" onClick={() => openEdit(u)}>
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isSelf}
                            title={isSelf ? "You cannot delete your own account" : undefined}
                            onClick={() => setDeleteTarget(u)}
                          >
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-[var(--ink-muted)]">
                  No users.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit user" : "New user"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <label className="grid gap-1 text-sm">
              Email
              <Input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              />
            </label>
            <label className="grid gap-1 text-sm">
              Name
              <Input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </label>
            <label className="grid gap-1 text-sm">
              Role
              <Select
                value={draft.role}
                onValueChange={(v) =>
                  setDraft({ ...draft, role: v === "ADMIN" ? "ADMIN" : "USER" })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">USER</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                </SelectContent>
              </Select>
            </label>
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
        title="Delete user"
        description={
          deleteTarget
            ? `${deleteTarget.email} will be hidden. You can restore it from “Show deleted”.`
            : undefined
        }
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  )
}