import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { PictureStrip } from '@/components/projects/PictureStrip'
import { ProjectsGallery } from '@/components/projects/ProjectsGallery'
import { PageHero } from '@/components/ui/PageHero'
import { PictureLoader } from '@/components/ui/PictureLoader'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getProjects } from '@/lib/content/projects'
import { pictureSlides } from '@/lib/content/showcase'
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
  const all = await getProjects(locale)
  // Projects with pictures come first.
  const projects = [...all.filter((p) => p.cover), ...all.filter((p) => !p.cover)]
  const s = await getTranslations('projects.showcase')
  const slides = pictureSlides(locale, (name, n) => s('view', { name, n }), all)
  return (
    <>
      {(slides.length > 0 || all.some((p) => p.cover)) && <PictureLoader />}
      <PageHero eyebrow={t('eyebrow')} title={t('title', { count: site.projectsCount })} lead={t('lead')} className="!pb-10 !pt-32 sm:!pb-12 sm:!pt-36" />
      <section className="container-kem">
        <ProjectsGallery projects={projects} />
        <p className="mt-8 max-w-3xl text-sm text-mist">{t('earlierNote')}</p>
      </section>
      <section id="gallery" aria-labelledby="gallery-title" className="container-kem mt-24 scroll-mt-28">
        <PictureStrip
          slides={slides}
          heading={
            <>
              <p className="eyebrow">{s('eyebrow')}</p>
              <h2 id="gallery-title" className="heading-md mt-3">
                {s('title')}
              </h2>
              <p className="mt-3 max-w-2xl text-mist">{s('lead')}</p>
            </>
          }
        />
      </section>
    </>
  )
}
