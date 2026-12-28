import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { InsightsList } from '@/components/insights/InsightsList'
import { ButtonLink } from '@/components/ui/Button'
import { PageHero } from '@/components/ui/PageHero'
import { PictureLoader } from '@/components/ui/PictureLoader'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getInsights, summarize } from '@/lib/content/insights'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'insights' })
  return pageMetadata({ locale, path: '/insights', title: t('meta.title'), description: t('meta.description') })
}

export default async function InsightsPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, insights] = await Promise.all([getTranslations('insights'), getInsights(locale)])
  return (
    <>
      {insights.some((a) => a.cover) && <PictureLoader />}
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <section className="container-kem pb-24">
        <InsightsList insights={insights.map(summarize)} />
        <div className="mt-16 flex flex-col items-start gap-4 rounded-3xl border border-line bg-ink p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">{t('faqCta.title')}</h2>
            <p className="mt-1 text-sm text-mist">{t('faqCta.text')}</p>
          </div>
          <ButtonLink href="/faq" variant="outline" className="shrink-0">{t('faqCta.cta')}</ButtonLink>
        </div>
      </section>
    </>
  )
}
