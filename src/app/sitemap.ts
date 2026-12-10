import type { MetadataRoute } from 'next'
import { disciplineByCode, disciplines, systems } from '@/content/disciplines'
import { getPathname } from '@/i18n/navigation'
import { publishedLocales } from '@/i18n/routing'
import { getInsights } from '@/lib/content/insights'
import { getProjects } from '@/lib/content/projects'
import { legalPages } from '@/lib/legal/types'
import { caseStudyLive } from '@/lib/nav'
import { site } from '@/lib/site'

/** Built on request so projects and articles published in the admin appear straight away. */
export const dynamic = 'force-dynamic'

const staticPaths: { path: string; priority: number }[] = [
  { path: '/', priority: 1 },
  { path: '/services', priority: 0.9 },
  { path: '/projects', priority: 0.9 },
  { path: '/start-project', priority: 0.8 },
  { path: '/contact', priority: 0.8 },
  { path: '/about', priority: 0.7 },
  { path: '/tools/design-fee-calculator', priority: 0.8 },
  { path: '/tools/construction-cost-calculator', priority: 0.8 },
  { path: '/tools/check-my-design', priority: 0.7 },
  { path: '/tools/tender-evaluation', priority: 0.7 },
  { path: '/tools/independent-engineering-report', priority: 0.7 },
  { path: '/tools/submittals-approval', priority: 0.7 },
  { path: '/insights', priority: 0.7 },
  { path: '/academy', priority: 0.6 },
  { path: '/faq', priority: 0.6 },
  { path: '/careers', priority: 0.5 },
  ...legalPages.map((p) => ({ path: `/legal/${p}`, priority: 0.2 })),
]

/** One entry per page, with its address in every published language. */
function entry(path: string, priority: number, lastModified?: string): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {}
  for (const l of publishedLocales) languages[l] = site.url + getPathname({ locale: l, href: path })
  return {
    url: languages.en,
    priority,
    lastModified: lastModified ? new Date(lastModified) : undefined,
    alternates: { languages: { ...languages, 'x-default': languages.en } },
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, insights] = await Promise.all([getProjects('en'), getInsights('en')])
  return [
    ...staticPaths.map((p) => entry(p.path, p.priority)),
    ...disciplines.map((d) => entry(`/services/${d.slug}`, 0.8)),
    ...systems.map((s) => entry(`/services/${disciplineByCode[s.discipline].slug}/${s.slug}`, 0.6)),
    ...projects.filter((p) => !p.sample).flatMap((p) => [
      entry(`/projects/${p.slug}`, 0.7),
      ...(caseStudyLive(p.caseStudy) ? [entry(`/projects/${p.slug}/3d`, 0.6)] : []),
    ]),
    ...insights.filter((a) => !a.sample).map((a) => entry(`/insights/${a.slug}`, 0.6, a.publishedAt)),
  ]
}
