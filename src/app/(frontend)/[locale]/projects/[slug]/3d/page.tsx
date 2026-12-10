import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { CaseStudyViewer } from '@/components/caseStudy/CaseStudyViewer'
import { tr } from '@/content/types'
import { resolveLocale } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { caseStudies } from '@/lib/caseStudies/registry'
import { getProject } from '@/lib/content/projects'
import { pageMetadata } from '@/lib/metadata'
import { caseStudyLive } from '@/lib/nav'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string; slug: string }> }

async function load(slug: string, locale: Locale) {
  const p = await getProject(slug, locale)
  if (!p?.caseStudy || !caseStudyLive(p.caseStudy) || !caseStudies[p.caseStudy]) return null
  return { project: p, id: p.caseStudy }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const found = await load(slug, locale as Locale)
  if (!found) return {}
  const t = await getTranslations({ locale: locale as Locale, namespace: 'caseStudy' })
  const title = tr(found.project.title, locale)
  return pageMetadata({ locale: locale as Locale, path: `/projects/${slug}/3d`, title: t('metaTitle', { title }), description: tr(found.project.summary, locale), noindex: found.project.sample })
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params
  const locale = await resolveLocale(params)
  const found = await load(slug, locale)
  if (!found) notFound()
  return (
    <div className="pt-20">
      <CaseStudyViewer id={found.id} title={tr(found.project.title, locale)} backHref={`/projects/${slug}`} />
    </div>
  )
}
