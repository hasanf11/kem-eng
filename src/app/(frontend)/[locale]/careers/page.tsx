import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { CareersForm } from '@/components/forms/CareersForm'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { disciplineByCode } from '@/content/disciplines'
import { jobs } from '@/content/jobs'
import { tr } from '@/content/types'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { pageMetadata } from '@/lib/metadata'
import { storageConfigured } from '@/lib/server/storage'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'careers.meta' })
  return pageMetadata({ locale, path: '/careers', title: t('title'), description: t('description') })
}

const why = ['w1', 'w2', 'w3', 'w4'] as const

export default async function CareersPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const t = await getTranslations()
  const positions = [...jobs.map((j) => ({ value: tr(j.title, 'en'), label: tr(j.title, locale) })), { value: 'Open application', label: t('careers.openApplication') }]

  return (
    <>
      <PageHero eyebrow={t('careers.eyebrow')} title={t('careers.title')} lead={t('careers.lead')} />

      <section className="container-kem">
        <h2 className="heading-md">{t('careers.why.title')}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {why.map((w) => (
            <div key={w} className="card p-6">
              <h3 className="font-display text-lg font-semibold text-white">{t(`careers.why.${w}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{t(`careers.why.${w}.text`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-kem mt-24">
        <h2 className="heading-md">{t('careers.openings')}</h2>
        {jobs.length === 0 ? (
          <p className="mt-6 text-mist">{t('careers.noOpenings')}</p>
        ) : (
          <ul className="mt-8 grid gap-3">
            {jobs.map((j) => {
              const d = disciplineByCode[j.discipline]
              return (
                <li key={j.slug} className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full px-2 py-0.5 font-mono text-[11px] font-bold text-on-color" style={{ background: d.color }} dir="ltr">
                        {d.code}
                      </span>
                      <span className="text-xs text-mist">
                        {t('careers.location')} · {t('careers.fullTime')}
                      </span>
                      {j.sample && <span className="sample-badge">{t('common.sample')}</span>}
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold text-white">{tr(j.title, locale)}</h3>
                    <p className="mt-1 max-w-2xl text-sm text-mist">{tr(j.summary, locale)}</p>
                  </div>
                  <a href="#apply" className="tap inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-teal-soft hover:text-white">
                    {t('careers.apply')} <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
                  </a>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="container-kem mt-24">
        <div className="card mx-auto max-w-4xl p-6 sm:p-10">
          <h2 className="heading-md">{t('careers.formTitle')}</h2>
          <div className="mt-8">
            <CareersForm positions={positions} uploadsEnabled={storageConfigured()} />
          </div>
        </div>
      </section>
    </>
  )
}
