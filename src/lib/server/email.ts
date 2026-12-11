import 'server-only'
import { Resend } from 'resend'
import { site } from '@/lib/site'

const brand = { teal: '#177e8d', night: '#070a0f', ink: '#0f1720' }

export function escapeHtml(v: unknown) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Branded email layout. */
export function emailLayout(title: string, bodyHtml: string, dir: 'ltr' | 'rtl' = 'ltr') {
  return `<!doctype html><html dir="${dir}"><body style="margin:0;background:#eef3f6;font-family:Segoe UI,Arial,sans-serif;color:${brand.ink}">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:14px;overflow:hidden">
  <tr><td style="background:${brand.night};padding:22px 28px"><img src="${site.url}/brand/kem-logo-white.png" width="139" height="80" alt="KEM Engineering" style="display:block;border:0;color:#fff;font-weight:700;letter-spacing:3px"></td></tr>
  <tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:20px;color:${brand.ink}">${escapeHtml(title)}</h1>${bodyHtml}</td></tr>
  <tr><td style="padding:18px 28px;background:#f6f8fa;font-size:12px;color:#5b6b7a">KEM Engineering · MEP engineering consultants · Beirut, Lebanon</td></tr>
  </table></td></tr></table></body></html>`
}

/** Renders submitted fields as a simple table for KEM's inbox. */
export function fieldsTable(fields: Record<string, unknown>) {
  const rows = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== '' && v !== null)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 10px;border-bottom:1px solid #e5eaef;color:#5b6b7a;font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td><td style="padding:8px 10px;border-bottom:1px solid #e5eaef;font-size:14px;white-space:pre-wrap">${escapeHtml(Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : v)}</td></tr>`,
    )
    .join('')
  return `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${rows}</table>`
}

type Mail = { to: string | string[]; subject: string; html: string; replyTo?: string }

/** Sends an email through Resend. Returns false (and logs) when email is not configured. */
export async function sendEmail(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM
  if (!key || !from) {
    console.info(`[email] not configured, skipped: ${mail.subject}`)
    return false
  }
  try {
    const resend = new Resend(key)
    const { error } = await resend.emails.send({ from, to: mail.to, subject: mail.subject, html: mail.html, replyTo: mail.replyTo })
    if (error) {
      console.error('[email] send failed', error.message)
      return false
    }
    return true
  } catch (e) {
    console.error('[email] send failed', e)
    return false
  }
}

export function kemInbox() {
  return process.env.KEM_INBOX_EMAIL || ''
}
