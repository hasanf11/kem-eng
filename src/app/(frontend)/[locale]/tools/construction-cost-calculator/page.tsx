import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ConstructionCostCalculator } from '@/components/calculators/ConstructionCostCalculator'
import { PageHero } from '@/components/ui/PageHero'
import { resolveLocale } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getRates } from '@/lib/calculators/getRates'
import { parseCostQuery } from '@/lib/calculators/params'
import { pageMetadata } from '@/lib/metadata'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'calc.costCalc' })
  return pageMetadata({ locale, path: '/tools/construction-cost-calculator', title: t('meta.title'), description: t('meta.description') })
}

export default async function ConstructionCostPage({ params, searchParams }: Props) {
  await resolveLocale(params)
  const t = await getTranslations('calc.costCalc')
  const { rates, sample } = await getRates()
  const initial = parseCostQuery(await searchParams)
  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <section className="container-kem">
        <ConstructionCostCalculator rates={rates} initial={initial} sampleRates={sample} />
      </section>
      <section className="container-kem mt-20">
        <h2 className="heading-md">{t('howTitle')}</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {(t.raw('how') as string[]).map((step, i) => (
            <li key={i} className="card p-6">
              <span className="font-mono text-sm text-teal-bright">{String(i + 1).padStart(2, '0')}</span>
              <p className="mt-3 text-paper/90">{step}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
