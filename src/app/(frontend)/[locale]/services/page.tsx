import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ButtonLink } from '@/components/ui/Button'
import SpotlightCard from '@/components/reactbits/SpotlightCard'
import { Icon } from '@/components/ui/Icon'
import { ServiceArt } from '@/components/services/ServiceArt'
import { PageHero } from '@/components/ui/PageHero'
import { disciplineDetails } from '@/content/disciplineDetails'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getDisciplines, getSystems } from '@/lib/content/services'
import { pageMetadata } from '@/lib/metadata'
import { SearchPalette } from '@/components/search/SearchPalette'
import { buildSearchIndex } from '@/lib/content/searchIndex'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'services.meta' })
  return pageMetadata({ locale, path: '/services', title: t('title'), description: t('description') })
}

export default async function ServicesPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const t = await getTranslations()
  const [disciplines, systems] = await Promise.all([getDisciplines(), getSystems()])

  return (
    <>
      <PageHero eyebrow={t('services.eyebrow')} title={t('services.title')} lead={t('services.lead')}>
        <SearchPalette
          items={buildSearchIndex(locale, [])}
          label={t('services.searchLabel')}
          triggerClassName="flex w-full max-w-xl items-center gap-3 rounded-2xl border border-white/15 bg-ink/70 px-5 py-4 text-start text-sm text-mist backdrop-blur transition hover:border-teal-bright"
        />
      </PageHero>
      <section className="container-kem">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {disciplines.map((d) => {
            const count = systems.filter((s) => s.discipline === d.code).length
            return (
              <li key={d.code}>
                <SpotlightCard spotlightColor={d.color} className="group h-full transition duration-300 hover:-translate-y-1">
                <Link
                  href={`/services/${d.slug}`}
                  className="relative isolate flex h-full flex-col p-6"
                  style={{ ['--c' as string]: d.color }}
                >
                  <span className="absolute inset-x-0 top-0 h-0.5 bg-[var(--c)]" />
                  <ServiceArt
                    code={d.code}
                    color={d.color}
                    backdrop={false}
                    className="pointer-events-none absolute bottom-2 end-2 -z-10 h-20 w-20 sm:h-28 sm:w-28 opacity-40 transition duration-500 group-hover:opacity-80"
                  />
                  <span className="flex items-center justify-between">
                    <span className="disc-text font-mono text-sm font-bold text-[var(--c)]" dir="ltr">
                      {d.code}
                    </span>
                    <span className="text-xs text-mist">{t('services.systemsCount', { count })}</span>
                  </span>
                  <span className="mt-8 font-display text-2xl font-semibold text-white">{tr(d.name, locale)}</span>
                  <span className="mt-3 flex-1 text-sm leading-relaxed text-mist">{tr(disciplineDetails[d.code].tagline, locale)}</span>
                  <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-white">
                    {t('common.learnMore')} <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </span>
                </Link>
                </SpotlightCard>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="container-kem mt-24">
        <div className="flex flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-line bg-ink/50 p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="heading-md">{t('services.ctaTitle')}</h2>
            <p className="mt-2 text-mist">{t('services.ctaText')}</p>
          </div>
          <ButtonLink href="/start-project" className="shrink-0">
            {t('nav.startProject')}
          </ButtonLink>
        </div>
      </section>
    </>
  )
}
