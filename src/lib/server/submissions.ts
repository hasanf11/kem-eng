import 'server-only'
import { createHash } from 'crypto'
import { getTranslations } from 'next-intl/server'
import { routing, type Locale } from '@/i18n/routing'
import { emailLayout, escapeHtml, fieldsTable, kemInbox, sendEmail } from './email'
import { requestTypes } from '@/payload/collections/Requests'
import { getPayloadClient } from './payload'
import { signedDownloadUrl } from './storage'

export type StoredFile = { name: string; path: string; size: number }

export type Submission = {
  type: string
  summary: string
  name?: string
  email?: string
  phone?: string
  company?: string
  message?: string
  details: Record<string, unknown>
  files?: StoredFile[]
  locale?: string
  ip?: string
}

/** Stores a website request, notifies KEM and confirms receipt to the visitor. */
export async function recordSubmission(sub: Submission): Promise<{ id: string | number | null }> {
  const locale = (routing.locales as readonly string[]).includes(sub.locale || '') ? (sub.locale as Locale) : 'en'
  let id: string | number | null = null

  // A database problem must never lose a request: KEM is still emailed below.
  try {
  const payload = await getPayloadClient()
  if (payload) {
    const doc = await payload.create({
      collection: 'requests',
      overrideAccess: true,
      data: {
        type: sub.type as (typeof requestTypes)[number]['value'],
        status: 'new',
        summary: sub.summary.slice(0, 250),
        name: sub.name,
        email: sub.email,
        phone: sub.phone,
        company: sub.company,
        message: sub.message,
        details: sub.details,
        files: sub.files,
        locale,
        ipHash: sub.ip ? createHash('sha256').update(sub.ip).digest('hex').slice(0, 16) : undefined,
      },
    })
    id = doc.id
  }
  } catch (e) {
    console.error('[submissions] could not store request', e instanceof Error ? e.message : e)
  }

  const inbox = kemInbox()
  const ref = id ? `#${id}` : ''
  if (inbox) {
    let fileList = ''
    if (sub.files?.length) {
      const links = await Promise.all(sub.files.map(async (f) => ({ f, url: await signedDownloadUrl(f.path, 60 * 60 * 24 * 7, f.name) })))
      fileList =
        `<p style="margin-top:20px;font-size:14px;font-weight:600">Files (download links valid for 7 days, also available in the admin dashboard)</p><ul>` +
        links.map(({ f, url }) => `<li style="font-size:13px">${url ? `<a href="${escapeHtml(url)}">${escapeHtml(f.name)}</a>` : escapeHtml(f.name)} (${Math.round(f.size / 1024)} KB)</li>`).join('') +
        `</ul>`
    }
    await sendEmail({
      to: inbox,
      replyTo: sub.email,
      subject: `[Website ${sub.type}] ${sub.summary} ${ref}`.trim(),
      html: emailLayout(sub.summary, fieldsTable({ name: sub.name, email: sub.email, phone: sub.phone, company: sub.company, ...sub.details }) + fileList),
    })
  }

  if (sub.email) {
    const t = await getTranslations({ locale, namespace: 'emails.received' })
    await sendEmail({
      to: sub.email,
      subject: t('subject'),
      html: emailLayout(
        t('title', { name: sub.name || '' }),
        `<p style="font-size:15px;line-height:1.6">${escapeHtml(t('body'))}</p><p style="font-size:13px;color:#5b6b7a">${escapeHtml(t('reference', { summary: sub.summary }))}</p>`,
        locale === 'ar' ? 'rtl' : 'ltr',
      ),
    })
  }
  return { id }
}
