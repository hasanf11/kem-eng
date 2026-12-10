import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ProjectsGallery } from '@/components/projects/ProjectsGallery'
import { PageHero } from '@/components/ui/PageHero'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getProjects } from '@/lib/content/projects'
import { pageMetadata } from '@/lib/metadata'
import { getSite } from '@/lib/server/siteSettings'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'projects.meta' })
  return pageMetadata({ locale, path: '/projects', title: t('title'), description: t('description') })
}

export default async function ProjectsPage({ params }: LocaleParams) {
  const site = await getSite()
  const locale = await resolveLocale(params)
  const t = await getTranslations('projects')
  const projects = await getProjects(locale)
  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title', { count: site.projectsCount })} lead={t('lead')} />
      <section className="container-kem">
        <ProjectsGallery projects={projects} />
      </section>
    </>
  )
}
