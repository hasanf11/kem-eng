import { getLocale, getTranslations } from 'next-intl/server'
import { RevealHeading } from '@/components/motion/RevealHeading'
import { ProjectsShowcase } from '@/components/projects/ProjectsShowcase'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import type { Locale } from '@/i18n/routing'
import { getProjects } from '@/lib/content/projects'
import { isStagePreview } from '@/lib/stage'
import { showcaseItems } from '@/lib/content/showcase'

const FEATURED = ['euphoria', 'emilian', 'iris', 'beyond', 'mixed-use-development']

/** Home page section with a selection of KEM's project pictures. */
export async function HomeProjects() {
  const locale = await getLocale()
  const t = await getTranslations('projects.showcase')
  const h = await getTranslations('home.work')
  // The project pages are closed in the preview build, so its tiles open the pictures instead.
  const linked = !isStagePreview()
  const items = showcaseItems(locale, (k) => t(`kinds.${k}`), (name, n) => t('view', { name, n }), FEATURED, linked ? await getProjects(locale as Locale) : [])

  return (
    <section aria-labelledby="home-work" className="relative py-24 sm:py-32">
      <div className="container-kem">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">{h('eyebrow')}</p>
            <div id="home-work">
              <RevealHeading text={h('title')} className="heading-lg mt-4" />
            </div>
            <p className="lead mt-5">{h(linked ? 'leadProjects' : 'lead')}</p>
          </div>
          <ButtonLink href="/projects" variant="outline">
            {h('all')} <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
          </ButtonLink>
        </div>
        <div className="mt-10">
          <ProjectsShowcase items={items} />
        </div>
      </div>
    </section>
  )
}
