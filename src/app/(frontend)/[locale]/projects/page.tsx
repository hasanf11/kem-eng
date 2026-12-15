import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ProjectsGallery } from '@/components/projects/ProjectsGallery'
import { ProjectsShowcase } from '@/components/projects/ProjectsShowcase'
import { PageHero } from '@/components/ui/PageHero'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getProjects } from '@/lib/content/projects'
import { showcaseItems } from '@/lib/content/showcase'
import { showcase } from '@/content/showcase'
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
  const s = await getTranslations('projects.showcase')
  const items = showcaseItems(locale, (k) => s(`kinds.${k}`), (name, n) => s('view', { name, n }))
  const video = showcase.find((p) => p.video)
  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title', { count: site.projectsCount })} lead={t('lead')} />
      <section id="gallery" aria-labelledby="gallery-title" className="container-kem scroll-mt-28">
        <p className="eyebrow">{s('eyebrow')}</p>
        <h2 id="gallery-title" className="heading-md mt-3">
          {s('title')}
        </h2>
        <p className="mt-3 max-w-2xl text-mist">{s('lead')}</p>
        <div className="mt-8">
          <ProjectsShowcase items={items} layout="grid" />
        </div>
        {video?.video && (
          <div className="card mt-6 grid items-center gap-6 overflow-hidden p-4 sm:grid-cols-[minmax(0,18rem)_1fr] sm:p-6">
            <video src={video.video.src} poster={video.video.poster} controls muted playsInline preload="none" className="aspect-[9/16] w-full rounded-xl bg-night object-cover" />
            <div>
              <h3 className="font-display text-2xl font-semibold text-white">{s('videoTitle')}</h3>
              <p className="mt-3 max-w-md text-mist">{s('videoLead')}</p>
            </div>
          </div>
        )}
      </section>
      <section className="container-kem mt-20">
        <p className="mb-6 max-w-3xl text-sm text-mist">{t('earlierNote')}</p>
        <ProjectsGallery projects={projects} />
      </section>
    </>
  )
}
