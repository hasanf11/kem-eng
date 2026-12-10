import 'server-only'
import '@/content/i18n'
import { sampleReels } from '@/content/academy'
import type { DisciplineCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import type { Locale } from '@/i18n/routing'
import { type AcademyTopic, parseInstagramUrl, type Reel } from '@/lib/academy/reels'
import { getPayloadClient } from '@/lib/server/payload'

/** Published academy reels from the admin; the sample list until KEM adds its own. */
export async function getReels(locale: Locale): Promise<Reel[]> {
  try {
    const payload = await getPayloadClient()
    if (payload) {
      const res = await payload.find({
        collection: 'academy-reels',
        locale,
        limit: 300,
        depth: 1,
        sort: ['order', '-createdAt'],
        where: { _status: { equals: 'published' } },
      })
      const reels = res.docs.flatMap((d): Reel[] => {
        const link = parseInstagramUrl(d.url)
        if (!link) return []
        const cover = d.cover && typeof d.cover === 'object' && d.cover.url ? { url: d.cover.url, alt: d.cover.alt || '' } : null
        return [{ id: String(d.id), ...link, title: d.title, summary: d.summary ?? '', discipline: d.discipline as DisciplineCode, topic: d.topic as AcademyTopic, cover }]
      })
      if (reels.length) return reels
    }
  } catch (e) {
    console.error('[content] academy unavailable, showing samples', e instanceof Error ? e.message : e)
  }
  if (locale === 'en') return sampleReels
  return sampleReels.map((r) => ({ ...r, title: tr({ en: r.title }, locale), summary: tr({ en: r.summary }, locale) }))
}
