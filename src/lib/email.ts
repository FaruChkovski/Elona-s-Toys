import 'server-only'
import { Resend } from 'resend'

export interface AdminEmail {
  to: string[]
  subject: string
  html: string
}

/**
 * Sends an admin email via Resend. No-ops (returns false) when `RESEND_API_KEY`
 * or `ADMIN_NOTIFY_FROM` is unset, so local/dev environments without email still
 * persist notifications and publish realtime events.
 */
export async function sendAdminEmail(email: AdminEmail): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.ADMIN_NOTIFY_FROM
  if (!apiKey || !from) return false

  const resend = new Resend(apiKey)
  await resend.emails.send({
    from,
    to: email.to,
    subject: email.subject,
    html: email.html,
  })
  return true
}