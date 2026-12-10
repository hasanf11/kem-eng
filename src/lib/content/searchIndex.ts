import 'server-only'
import { disciplineDetails } from '@/content/disciplineDetails'
import { disciplineByCode, disciplines, systems } from '@/content/disciplines'
import { systemDetails } from '@/content/systemDetails'
import { tr } from '@/content/types'

export type SearchItem = {
  kind: 'discipline' | 'system' | 'page'
  code?: string
  title: string
  subtitle?: string
  href: string
  color?: string
  /** Lower-case text the search runs against. */
  text: string
}

/** Everything the site search can find, in one language. */
export function buildSearchIndex(locale: string, pages: { title: string; href: string }[]): SearchItem[] {
  const items: SearchItem[] = []
  for (const d of disciplines) {
    const name = tr(d.name, locale)
    items.push({
      kind: 'discipline',
      code: d.code,
      title: name,
      subtitle: tr(disciplineDetails[d.code].tagline, locale),
      href: `/services/${d.slug}`,
      color: d.color,
      text: `${d.code} ${name} ${d.name.en}`.toLowerCase(),
    })
  }
  for (const s of systems) {
    const d = disciplineByCode[s.discipline]
    const det = systemDetails[s.code]
    const name = tr(s.name, locale)
    items.push({
      kind: 'system',
      code: s.code,
      title: name,
      subtitle: tr(d.name, locale),
      href: `/services/${d.slug}/${s.slug}`,
      color: d.color,
      text: `${s.code} ${s.code.replace('-', '')} ${name} ${s.name.en} ${tr(det.summary, locale)} ${det.keywords ?? ''} ${det.standards.join(' ')}`.toLowerCase(),
    })
  }
  for (const p of pages) items.push({ kind: 'page', title: p.title, href: p.href, text: p.title.toLowerCase() })
  return items
}
