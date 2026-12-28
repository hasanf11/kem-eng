import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { StatsBand } from '@/components/home/StatsBand'
import { TrustStrip } from '@/components/home/TrustStrip'
import { ButtonLink } from '@/components/ui/Button'
import { PictureLoader } from '@/components/ui/PictureLoader'
import { PageHero } from '@/components/ui/PageHero'
import { Link } from '@/i18n/navigation'
import { disciplines, systemsOf } from '@/content/disciplines'
import { team } from '@/content/team'
import { tr } from '@/content/types'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { pageMetadata } from '@/lib/metadata'
import SpotlightCard from '@/components/reactbits/SpotlightCard'
import { RevealHeading } from '@/components/motion/RevealHeading'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'about.meta' })
  return pageMetadata({ locale, path: '/about', title: t('title'), description: t('description') })
}

const steps = ['s1', 's2', 's3', 's4', 's5'] as const
const regions = ['lebanon', 'africa', 'gulf'] as const
const values = ['v1', 'v2', 'v3'] as const

export default async function AboutPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const t = await getTranslations('about')

  const folds = [
    {
      title: t('purpose.title'),
      rows: [
        { title: t('purpose.mission'), text: t('purpose.missionText') },
        { title: t('purpose.vision'), text: t('purpose.visionText') },
        { title: t('purpose.values'), text: (t.raw('purpose.valuesList') as string[]).join(' · ') },
      ],
    },
    { title: t('regions.title'), rows: regions.map((r) => ({ title: t(`regions.${r}`), text: t(`regions.${r}Text`) })) },
    { title: t('values.title'), rows: values.map((v) => ({ title: t(`values.${v}.title`), text: t(`values.${v}.text`) })) },
  ]

  return (
    <>
      <PictureLoader />
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={
          <>
            <span className="sm:hidden">{t('leadShort')}</span>
            <span className="max-sm:hidden">{t('lead')}</span>
          </>
        }
        className="max-sm:pb-10"
      />

      <section className="container-kem">
        <StatsBand />
      </section>

      <section className="container-kem mt-16 grid gap-5 sm:mt-28 sm:gap-12 lg:grid-cols-12">
        <RevealHeading text={t('story.title')} className="heading-lg lg:col-span-4" />
        <p className="leading-relaxed text-paper/85 sm:hidden">{t('story.short')}</p>
        <div className="space-y-6 max-sm:hidden text-lg leading-relaxed text-paper/85 lg:col-span-7 lg:col-start-6">
          <p>{t('story.p1')}</p>
          <p>{t('story.p2')}</p>
          <p>{t('story.p3')}</p>
        </div>
      </section>

      <section className="container-kem mt-8 sm:mt-28">
        <ul className="flex flex-wrap gap-2 sm:hidden">
          {disciplines.map((d) => (
            <li key={d.code}>
              <Link href={`/services/${d.slug}`} className="flex items-center gap-2 rounded-full border border-line bg-ink/70 px-3.5 py-2.5 text-sm font-medium text-white">
                <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                {tr(d.name, locale)}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="grid gap-3 max-sm:hidden sm:grid-cols-4">
          {disciplines.map((d) => (
            <li key={d.code}>
              <Link href={`/services/${d.slug}`} className="card relative block h-full overflow-hidden p-5 transition hover:border-white/20">
                <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: d.color }} />
                <span className="disc-text font-mono text-xs font-bold" style={{ color: d.color }} dir="ltr">
                  {d.code}
                </span>
                <span className="mt-2 block font-display font-semibold text-white">{tr(d.name, locale)}</span>
                <span className="mt-1 block text-xs text-mist">{t('systemsCount', { count: systemsOf(d.code).length })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-kem mt-16 sm:mt-28">
        <RevealHeading text={t('approach.title')} className="heading-lg" />
        <ol className="mt-7 sm:hidden">
          {steps.map((s, i) => (
            <li key={s} className="group relative flex gap-4 pb-6 last:pb-0">
              <span aria-hidden className="absolute bottom-0 start-[1.0625rem] top-9 w-px bg-teal-bright/30 group-last:hidden" />
              <span aria-hidden className="grid h-[2.125rem] w-[2.125rem] shrink-0 place-items-center rounded-full border border-teal-bright/50 bg-teal/15 font-display text-sm font-semibold text-teal-soft">{i + 1}</span>
              <div className="pt-1">
                <h3 className="font-display font-semibold text-white">{t(`approach.steps.${s}.title`)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-mist">{t(`approach.steps.${s}.text`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <ol className="mt-12 grid gap-4 max-sm:hidden sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s} className="sm:max-lg:last:col-span-2">
              <SpotlightCard className="h-full p-6">
                <span aria-hidden className="font-display text-4xl font-semibold text-teal-bright/30">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">{t(`approach.steps.${s}.title`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{t(`approach.steps.${s}.text`)}</p>
              </SpotlightCard>
            </li>
          ))}
        </ol>
      </section>

      {/* On phones the longer texts are folded, so the page stays short. */}
      <section className="container-kem mt-16 sm:hidden">
        <div className="card divide-y divide-line">
          {folds.map((f) => (
            <details key={f.title} name="about" className="group px-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-display font-semibold text-white">
                <h2>{f.title}</h2>
                <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-mist transition group-open:rotate-45">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                </span>
              </summary>
              <dl className="space-y-4 pb-6">
                {f.rows.map((r) => (
                  <div key={r.title}>
                    <dt className="text-sm font-semibold text-teal-soft">{r.title}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-mist">{r.text}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      </section>

      <section className="container-kem mt-28 max-sm:hidden">
        <RevealHeading text={t('purpose.title')} className="heading-lg" />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="card p-8">
            <h3 className="eyebrow">{t('purpose.mission')}</h3>
            <p className="mt-4 leading-relaxed text-paper">{t('purpose.missionText')}</p>
          </div>
          <div className="card p-8">
            <h3 className="eyebrow">{t('purpose.vision')}</h3>
            <p className="mt-4 leading-relaxed text-paper">{t('purpose.visionText')}</p>
          </div>
          <div className="card p-8">
            <h3 className="eyebrow">{t('purpose.values')}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {(t.raw('purpose.valuesList') as string[]).map((v) => (
                <li key={v} className="rounded-full border border-line px-3 py-1.5 text-sm text-white">
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container-kem mt-28 grid gap-6 max-sm:hidden md:grid-cols-3">
        <RevealHeading text={t('regions.title')} className="heading-lg md:col-span-3" />
        {regions.map((r) => (
          <div key={r} className="card p-8">
            <h3 className="font-display text-2xl font-semibold text-white">{t(`regions.${r}`)}</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">{t(`regions.${r}Text`)}</p>
          </div>
        ))}
      </section>

      <section className="container-kem mt-28 max-sm:hidden">
        <RevealHeading text={t('values.title')} className="heading-lg" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <div key={v} className="border-s-2 border-teal-bright/60 ps-6">
              <h3 className="font-display text-xl font-semibold text-white">{t(`values.${v}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{t(`values.${v}.text`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-kem mt-16 sm:mt-28">
        <RevealHeading text={t('team.title')} className="heading-lg" />
        <p className="lead mt-4 max-w-2xl max-sm:hidden">{t('team.lead')}</p>
        <div className="card mt-7 grid grid-cols-[8.5rem_minmax(0,1fr)] overflow-hidden sm:mt-10 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <Image src={team.lead.photo} alt={team.lead.name} width={640} height={640} sizes="(min-width: 1024px) 22rem, (min-width: 640px) 17rem, 9rem" className="aspect-square h-full w-full object-cover" />
          <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-12">
            <p className="eyebrow">{t('team.principal')}</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-white sm:mt-4 sm:text-3xl lg:text-4xl">
              <bdi>{team.lead.name}</bdi>
            </h3>
            <p className="mt-4 max-w-xl leading-relaxed text-paper/85 max-sm:hidden">{t('team.principalText')}</p>
            <div className="mt-4 sm:mt-7">
              <ButtonLink href="/contact" variant="outline">
                {t('cta.button')}
              </ButtonLink>
            </div>
          </div>
        </div>
        <div className="mt-3 grid gap-6 max-sm:gap-0 max-sm:rounded-[var(--radius-card)] max-sm:border max-sm:border-line max-sm:bg-ink/70 max-sm:divide-y max-sm:divide-line sm:mt-6 md:grid-cols-3">
          {(['coordination', 'mechanical', 'electrical'] as const).map((g) => (
            <div key={g} className="p-5 sm:rounded-[var(--radius-card)] sm:border sm:border-line sm:bg-ink/70 sm:p-8">
              <h3 className="eyebrow">{t(`team.${g}`)}</h3>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 sm:mt-5 sm:block sm:space-y-3">
                {team[g].map((n) => (
                  <li key={n} className="font-display font-semibold text-white sm:text-lg">
                    <bdi>{n}</bdi>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="container-kem mt-28 max-sm:hidden">
        <TrustStrip />
      </section>

      <section className="container-kem mt-14 sm:mt-24">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-teal-bright/30 bg-gradient-to-br from-teal/30 via-ink to-night p-7 sm:p-14">
          <h2 className="heading-lg max-w-2xl">{t('cta.title')}</h2>
          <p className="lead mt-4 max-w-xl">{t('cta.text')}</p>
          <ButtonLink href="/contact" className="mt-6 sm:mt-8">
            {t('cta.button')}
          </ButtonLink>
        </div>
      </section>
    </>
  )
}
