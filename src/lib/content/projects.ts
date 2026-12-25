import 'server-only'
import type { DisciplineCode } from '@/content/disciplines'
import { FOUNDED, kemProjects } from '@/content/kemProjects'
import { type Project, type ProjectImage, sampleProjects } from '@/content/projects'
import type { Locale } from '@/i18n/routing'
import { getPayloadClient } from '@/lib/server/payload'
import type { Media, Portfolio } from '@/payload-types'

function media(m: number | Media | null | undefined): ProjectImage | null {
  if (!m || typeof m === 'number' || !m.url) return null
  return { url: m.url, alt: m.alt || '', width: m.width ?? undefined, height: m.height ?? undefined }
}

/** Maps an admin portfolio entry (already in the requested language) to the site's project shape. */
function fromCms(doc: Portfolio, locale: Locale): Project {
  const text = (v: string | null | undefined) => ({ en: v ?? '', [locale]: v ?? '' })
  // A project without pictures in the admin shows the ones stored with the site.
  const stored = !doc.cover && !doc.gallery?.length ? kemProjects.find((p) => p.slug === doc.slug) : undefined
  const videoUrl = doc.videoUrl || stored?.videoUrl
  // Site-hosted videos keep the poster and shape they have in the built-in portfolio.
  const own = videoUrl ? kemProjects.find((p) => p.slug === doc.slug && p.videoUrl === videoUrl) : undefined
  return {
    slug: doc.slug,
    title: text(doc.title),
    sector: doc.sector,
    region: doc.region,
    country: text(doc.country),
    city: text(doc.city),
    year: doc.year ?? undefined,
    areaM2: doc.areaM2 ?? undefined,
    floors: doc.floors ?? undefined,
    status: doc.stage,
    disciplines: (doc.disciplines ?? []) as DisciplineCode[],
    services: (doc.services ?? []).map((s) => text(s.label)),
    summary: text(doc.summary),
    description: (doc.description ?? []).map((p) => text(p.text)),
    highlights: (doc.highlights ?? []).map((h) => ({ label: text(h.label), value: h.value })),
    cover: stored?.cover ?? media(doc.cover),
    gallery: stored?.gallery ?? (doc.gallery ?? []).map(media).filter((x): x is ProjectImage => !!x),
    videoUrl,
    videoPoster: own?.videoPoster,
    videoRatio: own?.videoRatio,
    earlier: !!doc.year && doc.year < FOUNDED,
    featured: doc.featured ?? false,
    caseStudy: doc.caseStudy ?? null,
  }
}

/** Featured projects come first; the rest keep their order. Samples never lead. */
function featuredFirst(list: Project[]) {
  const lead = (p: Project) => !!p.featured && !p.sample
  return [...list.filter(lead), ...list.filter((p) => !lead(p))]
}

/** Takes projects in Lebanon and abroad in turn, starting with the first of the list; each side keeps its order. */
function inTurn(list: Project[]) {
  const home = list.filter((p) => p.region === 'lebanon')
  const abroad = list.filter((p) => p.region !== 'lebanon')
  const [a, b] = list[0]?.region === 'lebanon' ? [home, abroad] : [abroad, home]
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(Boolean)
}

/** Order of the projects page: projects with pictures, then the others, samples last. */
export function listOrder(all: Project[]) {
  const real = all.filter((p) => !p.sample)
  return [...inTurn(real.filter((p) => p.cover)), ...inTurn(real.filter((p) => !p.cover)), ...all.filter((p) => p.sample)]
}

/** Published portfolio from the admin; KEM's built-in portfolio until projects are entered there. */
export async function getProjects(locale: Locale): Promise<Project[]> {
  try {
    const payload = await getPayloadClient()
    if (payload) {
      const res = await payload.find({ collection: 'portfolio', locale, limit: 200, depth: 1, sort: '-year', where: { _status: { equals: 'published' } } })
      if (res.docs.length) return featuredFirst(res.docs.map((d) => fromCms(d, locale)))
    }
  } catch (e) {
    console.error('[content] portfolio unavailable, showing samples', e instanceof Error ? e.message : e)
  }
  return featuredFirst([...kemProjects, ...sampleProjects])
}

export async function getProject(slug: string, locale: Locale) {
  const all = await getProjects(locale)
  return all.find((p) => p.slug === slug) ?? null
}
