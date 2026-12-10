import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { StartProjectForm } from '@/components/forms/StartProjectForm'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import { estimateConstruction, estimateDesignFee, formatMoney } from '@/lib/calculators/estimate'
import { getRates } from '@/lib/calculators/getRates'
import { parseCostQuery, parseFeeQuery } from '@/lib/calculators/params'
import type { StartProjectFormValues } from '@/lib/forms/schemas'
import type { Locale } from '@/i18n/routing'
import { pageMetadata } from '@/lib/metadata'
import { storageConfigured } from '@/lib/server/storage'
import { whatsappUrl } from '@/lib/site'
import { getSite } from '@/lib/server/siteSettings'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'startProject.meta' })
  return pageMetadata({ locale, path: '/start-project', title: t('title'), description: t('description') })
}

type Props = LocaleParams & { searchParams: Promise<Record<string, string | string[] | undefined>> }

/** A calculator result carried over into the form, so KEM sees what the visitor estimated. */
async function prefillFromCalculator(q: Record<string, string | string[] | undefined>, locale: Locale): Promise<Partial<StartProjectFormValues> | undefined> {
  const t = await getTranslations({ locale, namespace: 'calc' })
  const { rates } = await getRates()
  const money = (v: number) => formatMoney(v, rates.currency, locale)
  if (q.from === 'fee') {
    const i = parseFeeQuery(q)
    const r = estimateDesignFee(rates, i)
    const services: StartProjectFormValues['services'] = i.scope === 'fullBim' ? ['design', 'bim'] : i.scope === 'fullSupervision' ? ['design', 'supervision'] : ['design']
    return {
      type: i.type,
      location: i.location,
      area: i.area,
      disciplines: i.disciplines,
      services,
      stage: i.scope === 'concept' ? 'idea' : 'concept',
      description: t('prefill.fee', { scope: t(`scopes.${i.scope}`), range: `${money(r.total.low)} – ${money(r.total.high)}` }),
    }
  }
  if (q.from === 'cost') {
    const i = parseCostQuery(q)
    const r = estimateConstruction(rates, i)
    return {
      type: i.type,
      location: i.location,
      area: i.area,
      disciplines: i.disciplines,
      services: ['design'],
      description: t('prefill.cost', { spec: t(`specs.${i.spec}`), range: `${money(r.total.low)} – ${money(r.total.high)}` }),
    }
  }
  return undefined
}

export default async function StartProjectPage({ params, searchParams }: Props) {
  const site = await getSite()
  const locale = await resolveLocale(params)
  const t = await getTranslations()
  const initial = await prefillFromCalculator(await searchParams, locale)
  return (
    <>
      <PageHero eyebrow={t('startProject.eyebrow')} title={t('startProject.title')} lead={t('startProject.lead')} />
      <section className="container-kem grid gap-10 lg:grid-cols-12">
        <div className="card p-6 sm:p-10 lg:col-span-8">
          {initial && <p className="mb-8 rounded-xl border border-teal-bright/30 bg-teal/10 p-4 text-sm text-teal-soft">{t('calc.prefill.notice')}</p>}
          <StartProjectForm uploadsEnabled={storageConfigured()} initial={initial} />
        </div>
        <aside className="grid content-start gap-4 lg:col-span-4">
          <a
            href={whatsappUrl(t('startProject.title'), site.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-[var(--radius-card)] bg-[#0f7a40] p-6 font-display text-lg font-semibold text-on-teal hover:bg-[#0b6634]"
          >
            <Icon name="whatsapp" className="h-6 w-6" /> {t('contact.whatsappCta')}
          </a>
          <div className="card p-6 text-sm text-mist">
            <p className="font-semibold text-white">{t('contact.person')}</p>
            <p className="mt-1">{site.contactPerson}</p>
            <a href={`mailto:${site.email}`} className="mt-4 flex items-center gap-2 text-white hover:text-teal-soft">
              <Icon name="mail" className="h-4 w-4 text-teal-bright" /> {site.email}
            </a>
          </div>
        </aside>
      </section>
    </>
  )
}
