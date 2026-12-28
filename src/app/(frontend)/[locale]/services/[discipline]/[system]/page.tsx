import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { FlowLines } from '@/components/services/FlowLines'
import { ServiceArt } from '@/components/services/ServiceArt'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { disciplineByCode, systems } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { resolveLocale } from '@/i18n/params'
import { routing, type Locale } from '@/i18n/routing'
import { getSystem } from '@/lib/content/services'
import { pageMetadata } from '@/lib/metadata'
import { cn } from '@/lib/cn'

type Props = { params: Promise<{ locale: string; discipline: string; system: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    systems.map((s) => ({ locale, discipline: disciplineByCode[s.discipline].slug, system: s.slug })),
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, discipline, system } = await params
  const data = await getSystem(discipline, system)
  if (!data) return {}
  return pageMetadata({
    locale: locale as Locale,
    path: `/services/${data.discipline.slug}/${data.system.slug}`,
    title: `${data.system.code} ${tr(data.system.name, locale)}`,
    description: tr(data.detail.summary, locale),
  })
}

export default async function SystemPage({ params }: Props) {
  const { discipline, system } = await params
  const locale = await resolveLocale(params)
  const data = await getSystem(discipline, system)
  if (!data) notFound()
  const t = await getTranslations()
  const { discipline: d, system: s, detail, siblings } = data
  const c = d.color

  return (
    <>
      <section className="relative isolate overflow-hidden pb-14 pt-36 sm:pt-44">
        <div className="absolute -top-40 end-0 -z-10 h-[30rem] w-[30rem] rounded-full opacity-20 blur-[140px]" style={{ background: c }} />
        <FlowLines color={c} className="absolute inset-x-0 bottom-0 -z-10 h-56 w-full opacity-40 [mask-image:linear-gradient(to_top,black,transparent)]" />
        <ServiceArt
          code={d.code}
          color={c}
          className="pointer-events-none absolute end-[-3rem] top-24 -z-10 h-52 w-52 opacity-25 sm:end-0 sm:h-64 sm:w-64 sm:opacity-35 lg:end-[max(2rem,calc(50%-38rem))] lg:top-32 lg:h-[22rem] lg:w-[22rem] lg:opacity-90"
        />
        <div className="container-kem">
          <nav aria-label={t('services.breadcrumb')} className="flex flex-wrap items-center gap-2 text-xs text-mist">
            <Link href="/services" className="tap hover:text-white">
              {t('nav.services')}
            </Link>
            <span>/</span>
            <Link href={`/services/${d.slug}`} className="tap hover:text-white">
              {tr(d.name, locale)}
            </Link>
            <span>/</span>
            <span className="text-white" dir="ltr">
              {s.code}
            </span>
          </nav>
          <p className="mt-8 inline-flex rounded-full px-3 py-1 font-mono text-sm font-bold text-on-color" style={{ background: c }} dir="ltr">
            {s.code}
          </p>
          <h1 className="heading-xl mt-5 max-w-4xl text-white">{tr(s.name, locale)}</h1>
          <p className="lead mt-6 max-w-3xl">{tr(detail.summary, locale)}</p>
        </div>
      </section>

      <section className="container-kem grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="heading-md">{t('services.systemDesignTitle')}</h2>
          <ul className="mt-6 grid gap-3">
            {detail.design.map((x) => (
              <li key={x.en} className="card flex items-start gap-3 p-4 text-paper/90">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" style={{ color: c }} />
                {tr(x, locale)}
              </li>
            ))}
          </ul>
        </div>
        <aside className="grid content-start gap-6 lg:col-span-5">
          <div className="card p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('services.applicationsTitle')}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {detail.applications.map((a) => (
                <li key={a.en} className="rounded-full bg-white/5 px-3 py-1 text-sm text-white">
                  {tr(a, locale)}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('services.standardsTitle')}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {detail.standards.map((x) => (
                <li key={x} className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-paper" dir="ltr">
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[var(--radius-card)] border border-line p-6" style={{ background: `linear-gradient(140deg, ${c}26, transparent 70%)` }}>
            <p className="font-display text-lg font-semibold text-white">{t('services.systemCta', { name: tr(s.name, locale) })}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/start-project" className="px-5 py-2.5">
                {t('nav.startProject')}
              </ButtonLink>
            </div>
          </div>
        </aside>
      </section>

      <section className="container-kem mt-20">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('services.otherSystems', { name: tr(d.name, locale) })}</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {siblings.map((x) => (
            <li key={x.code}>
              <Link
                href={`/services/${d.slug}/${x.slug}`}
                aria-current={x.code === s.code ? 'page' : undefined}
                className={cn('flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition pointer-coarse:py-2.5', x.code === s.code ? 'text-white' : 'border-line text-mist hover:text-white')}
                style={x.code === s.code ? { borderColor: c, background: `${c}22` } : undefined}
              >
                <span className="disc-text font-mono text-xs font-bold" style={{ color: c }} dir="ltr">
                  {x.code}
                </span>
                {tr(x.name, locale)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
