import 'server-only'
import '@/content/i18n'
import { cache } from 'react'
import type { DisciplineCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { sampleFaqs, sampleInsights } from '@/content/insights'
import type { Locale } from '@/i18n/routing'
import { countWords, type Faq, type FaqCategory, type Insight, type InsightCategory, type InsightSummary, lexicalText, readingMinutes } from '@/lib/insights/types'
import { getPayloadClient } from '@/lib/server/payload'
import type { Insight as InsightDoc } from '@/payload-types'

function fromCms(d: InsightDoc): Insight {
  const cover = d.cover && typeof d.cover === 'object' && d.cover.url ? { url: d.cover.url, alt: d.cover.alt || '' } : null
  return {
    id: String(d.id),
    slug: d.slug,
    title: d.title,
    excerpt: d.excerpt,
    category: d.category as InsightCategory,
    disciplines: (d.disciplines ?? []) as DisciplineCode[],
    publishedAt: d.publishedAt,
    author: d.author || 'KEM Engineering',
    readMinutes: readingMinutes(countWords(lexicalText(d.body))),
    cover,
    body: { kind: 'rich', value: d.body },
  }
}

/** Published articles from the admin, newest first; the sample articles until KEM publishes its own. */
export const getInsights = cache(async (locale: Locale): Promise<Insight[]> => {
  try {
    const payload = await getPayloadClient()
    if (payload) {
      const res = await payload.find({
        collection: 'insights',
        locale,
        limit: 200,
        depth: 1,
        sort: '-publishedAt',
        where: { _status: { equals: 'published' } },
      })
      if (res.docs.length) return res.docs.map(fromCms)
    }
  } catch (e) {
    console.error('[content] insights unavailable, showing samples', e instanceof Error ? e.message : e)
  }
  return sampleInsights.map((a) => localizeSample(a, locale))
})

/** Sample text in the page language, when a translation exists. */
const local = (text: string, locale: Locale) => tr({ en: text }, locale)

function localizeSample(a: Insight, locale: Locale): Insight {
  if (locale === 'en' || a.body.kind !== 'blocks') return a
  return {
    ...a,
    title: local(a.title, locale),
    excerpt: local(a.excerpt, locale),
    body: { kind: 'blocks', value: a.body.value.map((b) => (b.type === 'ul' ? { ...b, items: b.items.map((i) => local(i, locale)) } : { ...b, text: local(b.text, locale) })) },
  }
}

export const summarize = ({ body: _body, ...rest }: Insight): InsightSummary => rest

export async function getInsight(slug: string, locale: Locale) {
  return (await getInsights(locale)).find((a) => a.slug === slug) ?? null
}

/** Published questions from the admin; the sample questions until KEM adds its own. */
export const getFaqs = cache(async (locale: Locale): Promise<Faq[]> => {
  try {
    const payload = await getPayloadClient()
    if (payload) {
      const res = await payload.find({
        collection: 'faqs',
        locale,
        limit: 300,
        depth: 0,
        sort: ['order', 'createdAt'],
        where: { _status: { equals: 'published' } },
      })
      if (res.docs.length) return res.docs.map((d) => ({ id: String(d.id), question: d.question, answer: d.answer, category: d.category as FaqCategory }))
    }
  } catch (e) {
    console.error('[content] faq unavailable, showing samples', e instanceof Error ? e.message : e)
  }
  return sampleFaqs.map((f) => (locale === 'en' ? f : { ...f, question: local(f.question, locale), answer: local(f.answer, locale) }))
})
