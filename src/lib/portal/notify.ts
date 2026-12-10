import { createTranslator } from 'next-intl'
import type { Payload } from 'payload'
import { loadMessages } from '@/i18n/messages'
import { routing, type Locale } from '@/i18n/routing'
import { emailLayout, escapeHtml, sendEmail } from '@/lib/server/email'
import { site } from '@/lib/site'
import { reviewCodeColors, type ReviewCode } from '@/lib/submittals/codes'
import type { ClientFile, ClientProject, Submittal } from '@/payload-types'

/** Portal users of the project's client who receive emails, with the client's language. */
async function recipients(payload: Payload, projectRef: number | ClientProject) {
  const project = typeof projectRef === 'object' ? projectRef : await payload.findByID({ collection: 'client-projects', id: projectRef, depth: 0, overrideAccess: true })
  const clientId = typeof project.client === 'object' ? project.client.id : project.client
  const client = await payload.findByID({ collection: 'clients', id: clientId, depth: 0, overrideAccess: true })
  const emails = client.notifications === false ? [] : (client.portalUsers ?? []).map((u) => u.email).filter(Boolean)
  const locale: Locale = (routing.locales as readonly string[]).includes(client.language ?? '') ? (client.language as Locale) : 'en'
  return { project, emails, locale }
}

function projectUrl(locale: Locale, id: number) {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`
  return `${site.url}${prefix}/portal/projects/${id}`
}

function button(href: string, label: string) {
  return `<p style="margin:26px 0 6px"><a href="${escapeHtml(href)}" style="background:#167c8b;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;font-size:14px;display:inline-block">${escapeHtml(label)}</a></p>`
}

async function translator(locale: Locale) {
  return createTranslator({ locale, messages: await loadMessages(locale), namespace: 'emails.portal' })
}

/** Emails the client's portal users when a submittal is submitted, under review or returned with a code. */
export async function notifySubmittal(payload: Payload, doc: Submittal) {
  const { project, emails, locale } = await recipients(payload, doc.project)
  if (!emails.length) return
  const t = await translator(locale)
  const status = t(`status.${doc.status}`)
  const code = doc.status === 'returned' && doc.code ? (doc.code as ReviewCode) : null
  const subject = code
    ? t('submittal.subjectCode', { project: project.title, number: doc.number, code, codeName: t(`codes.${code}`) })
    : t('submittal.subjectStatus', { project: project.title, number: doc.number, status })
  const badge = code
    ? `<p style="margin:0 0 18px"><span style="display:inline-block;background:${reviewCodeColors[code]};color:#070a0f;font-weight:700;border-radius:8px;padding:6px 12px">${code} · ${escapeHtml(t(`codes.${code}`))}</span></p>`
    : `<p style="margin:0 0 18px;font-size:14px;color:#5b6b7a">${escapeHtml(t('submittal.statusLine', { status }))}</p>`
  const body =
    badge +
    `<p style="font-size:15px;margin:0 0 6px"><strong>${escapeHtml(doc.number)}</strong> · ${escapeHtml(doc.title)}${doc.revision ? ` · Rev ${doc.revision}` : ''}</p>` +
    `<p style="font-size:14px;color:#5b6b7a;margin:0">${escapeHtml(project.title)}</p>` +
    (doc.comments ? `<p style="font-size:14px;line-height:1.6;white-space:pre-wrap;background:#f6f8fa;border-radius:10px;padding:14px;margin-top:18px">${escapeHtml(doc.comments)}</p>` : '') +
    button(projectUrl(locale, project.id), t('open'))
  await sendEmail({ to: emails, subject, html: emailLayout(t('submittal.title'), body, locale === 'ar' ? 'rtl' : 'ltr') })
}

/** Emails the client's portal users when a document is shared with them. */
export async function notifyDocument(payload: Payload, doc: ClientFile) {
  const { project, emails, locale } = await recipients(payload, doc.project)
  if (!emails.length) return
  const t = await translator(locale)
  const body =
    `<p style="font-size:15px;line-height:1.6;margin:0">${escapeHtml(t('document.body', { project: project.title }))}</p>` +
    `<p style="font-size:15px;margin:16px 0 0"><strong>${escapeHtml(doc.title)}</strong>${doc.revision ? ` · ${escapeHtml(doc.revision)}` : ''}</p>` +
    button(projectUrl(locale, project.id), t('open'))
  await sendEmail({ to: emails, subject: t('document.subject', { project: project.title, title: doc.title }), html: emailLayout(t('document.title'), body, locale === 'ar' ? 'rtl' : 'ltr') })
}
