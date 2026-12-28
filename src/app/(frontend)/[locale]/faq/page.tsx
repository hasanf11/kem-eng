import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { AskAssistantButton } from '@/components/assistant/AskAssistantButton'
import { FaqList } from '@/components/insights/FaqList'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getFaqs } from '@/lib/content/insights'
import { pageMetadata } from '@/lib/metadata'
import { getSite } from '@/lib/server/siteSettings'
import { whatsappUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'faq' })
  return pageMetadata({ locale, path: '/faq', title: t('meta.title'), description: t('meta.description') })
}

export default async function FaqPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, faqs, site] = await Promise.all([getTranslations('faq'), getFaqs(locale), getSite()])
  const real = faqs.filter((f) => !f.sample)
  return (
    <>
      {real.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            inLanguage: locale,
            mainEntity: real.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
          }}
        />
      )}
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <section className="container-kem pb-24">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-16">
          <FaqList faqs={faqs} />
          <aside className="rounded-3xl border border-line bg-ink p-8 lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-display text-xl font-semibold text-white">{t('more.title')}</h2>
            <p className="mt-1 text-sm text-mist">{t('more.text')}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={whatsappUrl(t('more.whatsappText'), site.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 text-sm font-semibold text-on-teal hover:bg-teal-bright">
                <Icon name="whatsapp" className="h-4 w-4" />
                {t('more.whatsapp')}
              </a>
              <ButtonLink href="/contact" variant="outline">{t('more.contact')}</ButtonLink>
              <AskAssistantButton label={t('more.assistant')} />
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
