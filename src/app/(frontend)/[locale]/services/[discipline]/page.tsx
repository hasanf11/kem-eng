import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { FlowLines } from '@/components/services/FlowLines'
import { ServiceArt } from '@/components/services/ServiceArt'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { resolveLocale } from '@/i18n/params'
import { routing, type Locale } from '@/i18n/routing'
import { getDiscipline } from '@/lib/content/services'
import { pageMetadata } from '@/lib/metadata'
import { SystemLink } from '@/components/services/SystemLink'

type Props = { params: Promise<{ locale: string; discipline: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => disciplines.map((d) => ({ locale, discipline: d.slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, discipline } = await params
  const d = await getDiscipline(discipline)
  if (!d) return {}
  return pageMetadata({
    locale: locale as Locale,
    path: `/services/${d.slug}`,
    title: `${tr(d.name, locale)} (${d.code})`,
    description: tr(d.detail.tagline, locale),
  })
}

export default async function DisciplinePage({ params }: Props) {
  const { discipline } = await params
  const locale = await resolveLocale(params)
  const d = await getDiscipline(discipline)
  if (!d) notFound()
  const t = await getTranslations()
  const index = disciplines.findIndex((x) => x.code === d.code)
  const prev = disciplines[(index + disciplines.length - 1) % disciplines.length]
  const next = disciplines[(index + 1) % disciplines.length]

  return (
    <>
      <section className="relative isolate overflow-hidden pb-16 pt-36 sm:pt-44" style={{ ['--c' as string]: d.color }}>
        <div className="absolute -top-40 start-1/3 -z-10 h-[34rem] w-[34rem] rounded-full bg-[var(--c)] opacity-20 blur-[140px]" />
        <FlowLines color={d.color} className="absolute inset-x-0 bottom-0 -z-10 h-64 w-full opacity-60 [mask-image:linear-gradient(to_top,black,transparent)]" />
        <ServiceArt
          code={d.code}
          color={d.color}
          className="pointer-events-none absolute end-[-3rem] top-24 -z-10 h-56 w-56 opacity-30 sm:end-0 sm:h-72 sm:w-72 sm:opacity-40 lg:end-[max(2rem,calc(50%-38rem))] lg:top-32 lg:h-[26rem] lg:w-[26rem] lg:opacity-100"
        />
        <div className="container-kem">
          <nav aria-label={t('services.breadcrumb')} className="flex items-center gap-2 text-xs text-mist">
            <Link href="/services" className="tap hover:text-white">
              {t('nav.services')}
            </Link>
            <span>/</span>
            <span className="text-white">{tr(d.name, locale)}</span>
          </nav>
          <p className="mt-8 flex items-center gap-3">
            <span className="rounded-full bg-[var(--c)] px-3 py-1 font-mono text-sm font-bold text-on-color" dir="ltr">
              {d.code}
            </span>
            <span className="text-sm text-mist">{t('services.systemsCount', { count: d.systems.length })}</span>
          </p>
          <h1 className="heading-xl mt-5 max-w-4xl text-white">{tr(d.name, locale)}</h1>
          <p className="mt-5 disc-text max-w-2xl font-display text-2xl text-[var(--c)]">{tr(d.detail.tagline, locale)}</p>
          <p className="lead mt-6 max-w-3xl">{tr(d.detail.intro, locale)}</p>
        </div>
      </section>

      <section className="container-kem" style={{ ['--c' as string]: d.color }}>
        <h2 className="heading-md">{t('services.systemsTitle')}</h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {d.systems.map((s) => (
            <li key={s.code}>
              <SystemLink system={s} disciplineSlug={d.slug} color={d.color} locale={locale} />
            </li>
          ))}
        </ul>
      </section>

      <section className="container-kem mt-20 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="heading-md">{t('services.scopeTitle')}</h2>
          <ul className="mt-6 grid gap-3">
            {d.detail.scope.map((s) => (
              <li key={s.en} className="flex items-start gap-3 text-paper/90">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" style={{ color: d.color }} />
                {tr(s, locale)}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid content-start gap-8">
          <div className="card p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('services.deliverablesTitle')}</h2>
            <ul className="mt-4 grid gap-2 text-sm text-white">
              {d.detail.deliverables.map((x) => (
                <li key={x.en} className="flex items-center gap-2">
                  <Icon name="file" className="h-4 w-4 text-mist" /> {tr(x, locale)}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('services.standardsTitle')}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {d.detail.standards.map((s) => (
                <li key={s} className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-paper" dir="ltr">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container-kem mt-20">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-line p-8 sm:p-12" style={{ background: `linear-gradient(120deg, ${d.color}33, transparent 60%)` }}>
          <h2 className="heading-md max-w-2xl">{t('services.disciplineCta', { name: tr(d.name, locale) })}</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/start-project">{t('nav.startProject')}</ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              {t('nav.contact')}
            </ButtonLink>
          </div>
        </div>
      </section>

      <nav aria-label={t('services.moreDisciplines')} className="container-kem mt-12 grid grid-cols-2 gap-3">
        <Link href={`/services/${prev.slug}`} className="card p-5 text-sm transition hover:border-white/20">
          <span className="text-mist">← {prev.code}</span>
          <span className="mt-1 block font-semibold text-white">{tr(prev.name, locale)}</span>
        </Link>
        <Link href={`/services/${next.slug}`} className="card p-5 text-end text-sm transition hover:border-white/20">
          <span className="text-mist">{next.code} →</span>
          <span className="mt-1 block font-semibold text-white">{tr(next.name, locale)}</span>
        </Link>
      </nav>
    </>
  )
}
