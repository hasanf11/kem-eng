import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { StatsBand } from '@/components/home/StatsBand'
import { TrustStrip } from '@/components/home/TrustStrip'
import { ButtonLink } from '@/components/ui/Button'
import { PictureLoader } from '@/components/ui/PictureLoader'
import { PageHero } from '@/components/ui/PageHero'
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

  return (
    <>
      <PictureLoader />
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />

      <section className="container-kem">
        <StatsBand />
      </section>

      <section className="container-kem mt-28 grid gap-12 lg:grid-cols-12">
        <RevealHeading text={t('story.title')} className="heading-lg lg:col-span-4" />
        <div className="space-y-6 text-lg leading-relaxed text-paper/85 lg:col-span-7 lg:col-start-6">
          <p>{t('story.p1')}</p>
          <p>{t('story.p2')}</p>
          <p>{t('story.p3')}</p>
        </div>
      </section>

      <section className="container-kem mt-28">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {disciplines.map((d) => (
            <li key={d.code} className="card relative overflow-hidden p-5">
              <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: d.color }} />
              <span className="disc-text font-mono text-xs font-bold" style={{ color: d.color }} dir="ltr">
                {d.code}
              </span>
              <p className="mt-2 font-display font-semibold text-white">{tr(d.name, locale)}</p>
              <p className="mt-1 text-xs text-mist">{t('systemsCount', { count: systemsOf(d.code).length })}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-kem mt-28">
        <RevealHeading text={t('approach.title')} className="heading-lg" />
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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

      <section className="container-kem mt-28">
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

      <section className="container-kem mt-28 grid gap-6 md:grid-cols-3">
        <RevealHeading text={t('regions.title')} className="heading-lg md:col-span-3" />
        {regions.map((r) => (
          <div key={r} className="card p-8">
            <h3 className="font-display text-2xl font-semibold text-white">{t(`regions.${r}`)}</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">{t(`regions.${r}Text`)}</p>
          </div>
        ))}
      </section>

      <section className="container-kem mt-28">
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

      <section className="container-kem mt-28">
        <RevealHeading text={t('team.title')} className="heading-lg" />
        <p className="lead mt-4 max-w-2xl">{t('team.lead')}</p>
        <div className="card mt-10 grid overflow-hidden sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <Image src={team.lead.photo} alt={team.lead.name} width={640} height={640} sizes="(min-width: 1024px) 22rem, (min-width: 640px) 17rem, 100vw" className="aspect-square h-full w-full object-cover" />
          <div className="flex flex-col justify-center p-8 lg:p-12">
            <p className="eyebrow">{t('team.principal')}</p>
            <h3 className="mt-4 font-display text-3xl font-semibold text-white lg:text-4xl">
              <bdi>{team.lead.name}</bdi>
            </h3>
            <p className="mt-4 max-w-xl leading-relaxed text-paper/85">{t('team.principalText')}</p>
            <div className="mt-7">
              <ButtonLink href="/contact" variant="outline">
                {t('cta.button')}
              </ButtonLink>
            </div>
          </div>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {(['coordination', 'mechanical', 'electrical'] as const).map((g) => (
            <div key={g} className="card p-8">
              <h3 className="eyebrow">{t(`team.${g}`)}</h3>
              <ul className="mt-5 space-y-3">
                {team[g].map((n) => (
                  <li key={n} className="font-display text-lg font-semibold text-white">
                    <bdi>{n}</bdi>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="container-kem mt-28">
        <TrustStrip />
      </section>

      <section className="container-kem mt-24">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-teal-bright/30 bg-gradient-to-br from-teal/30 via-ink to-night p-10 sm:p-14">
          <h2 className="heading-lg max-w-2xl">{t('cta.title')}</h2>
          <p className="lead mt-4 max-w-xl">{t('cta.text')}</p>
          <ButtonLink href="/contact" className="mt-8">
            {t('cta.button')}
          </ButtonLink>
        </div>
      </section>
    </>
  )
}
