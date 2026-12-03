import 'server-only'
import { prisma } from '@/lib/prisma'
import { publishEvent } from '@/lib/realtime/publish'
import { sendAdminEmail } from '@/lib/email'

export interface NotifyInput {
  type: string
  title: string
  body: string
  entity?: string
  entityId?: string
}

// Per entity+type debounce window (ms) to avoid email storms on bulk edits.
const EMAIL_DEBOUNCE_MS = 5 * 60 * 1000
const recentEmails = new Map<string, number>()

function shouldEmail(key: string): boolean {
  const last = recentEmails.get(key)
  const now = Date.now()
  if (last && now - last < EMAIL_DEBOUNCE_MS) return false
  recentEmails.set(key, now)
  return true
}

/**
 * Persists a notification, publishes it in realtime, and (for low-stock and
 * settings-change types) emails offline admins. Idempotent/debounced per
 * entity+type so rapid mutations do not flood inboxes.
 */
export async function notify(input: NotifyInput): Promise<void> {
  const notification = await prisma.notification.create({
    data: {
      type: input.type,
      title: input.title,
      body: input.body,
      entity: input.entity ?? null,
      entityId: input.entityId ?? null,
    },
  })

  await publishEvent('notification.created', notification)

  const emailRelevant =
    input.type === 'low-stock' || input.type === 'settings-change'
  if (!emailRelevant) return

  const recipients = (process.env.ADMIN_NOTIFY_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (recipients.length === 0) return

  const key = `${input.type}:${input.entity ?? ''}:${input.entityId ?? ''}`
  if (!shouldEmail(key)) return

  try {
    await sendAdminEmail({
      to: recipients,
      subject: `[Elona's Toys] ${input.title}`,
      html: renderEmailHtml(input.title, input.body),
    })
  } catch {
    // Email is best-effort; the Notification row + realtime event already landed.
  }
}

function renderEmailHtml(title: string, body: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return `<!doctype html>
<html><body style="font-family:Arial,sans-serif;background:#0f0f14;color:#e8e8f0;padding:24px">
  <div style="max-width:480px;margin:0 auto;background:#1a1a24;border-radius:12px;padding:24px">
    <h2 style="margin:0 0 8px;color:#b58cff">${esc(title)}</h2>
    <p style="margin:0;line-height:1.5;color:#c9c9d6">${esc(body)}</p>
    <p style="margin-top:24px;font-size:12px;color:#6b6b80">Elona's Toys — Admin notification</p>
  </div>
</body></html>`
}