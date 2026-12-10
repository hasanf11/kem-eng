import 'server-only'
import { cache } from 'react'
import { legalAr } from '@/content/legal/ar'
import { legalEn } from '@/content/legal/en'
import { legalFr } from '@/content/legal/fr'
import type { Locale } from '@/i18n/routing'
import type { Insight } from '@/lib/insights/types'
import type { LegalPage, LegalSet } from '@/lib/legal/types'
import { getPayloadClient } from '@/lib/server/payload'
import { getSite } from '@/lib/server/siteSettings'

const builtIn: Record<Locale, LegalSet> = { en: legalEn, ar: legalAr, fr: legalFr }

export type LegalContent = {
  page: LegalPage
  title: string
  summary: string
  body: Insight['body']
  /** Built-in template text, shown until KEM publishes its own wording in the admin. */
  template: boolean
  updatedAt: string | null
}

/** A legal page: KEM's published wording from the admin, or the built-in template. */
export const getLegalPage = cache(async (page: LegalPage, locale: Locale): Promise<LegalContent> => {
  try {
    const payload = await getPayloadClient()
    if (payload) {
      const res = await payload.find({
        collection: 'legal-pages',
        locale,
        limit: 1,
        depth: 0,
        where: { and: [{ page: { equals: page } }, { _status: { equals: 'published' } }] },
      })
      const d = res.docs[0]
      if (d) return { page, title: d.title, summary: d.summary || '', body: { kind: 'rich', value: d.body }, template: false, updatedAt: d.updatedAt }
    }
  } catch (e) {
    console.error('[content] legal pages unavailable, showing templates', e instanceof Error ? e.message : e)
  }
  const { email } = await getSite()
  const fill = (s: string) => s.replaceAll('{email}', email)
  const doc = builtIn[locale][page]
  return {
    page,
    title: doc.title,
    summary: doc.summary,
    body: { kind: 'blocks', value: doc.blocks.map((b) => (b.type === 'ul' ? { ...b, items: b.items.map(fill) } : { ...b, text: fill(b.text) })) },
    template: true,
    updatedAt: null,
  }
})
