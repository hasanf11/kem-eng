import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { TrackLead } from '@/components/analytics/SiteAnalytics'
import { ButtonLink, buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import { whatsappUrl } from '@/lib/site'
import { getSite } from '@/lib/server/siteSettings'

export const metadata: Metadata = { title: 'Thank you', robots: { index: false } }

export default async function ThankYouPage({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ type?: string; ref?: string }> }) {
  const site = await getSite()
  await resolveLocale(params)
  const { ref, type } = await searchParams
  const t = await getTranslations('thankYou')
  const variant = type && /^[a-z-]{1,30}$/.test(type) && t.has(`types.${type}.title` as 'types.careers.title') ? (type as 'careers') : null
  return (
    <section className="grid-bg relative flex min-h-[85dvh] items-center pt-28">
      <TrackLead type={variant ?? 'request'} reference={ref && /^[\w-]{1,40}$/.test(ref) ? ref : undefined} />
      <div className="container-kem max-w-3xl">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal text-on-teal shadow-[0_0_50px_-8px_#1fa3b3]">
          <Icon name="check" className="h-7 w-7" />
        </span>
        <p className="eyebrow mt-8">{t('eyebrow')}</p>
        <h1 className="heading-lg mt-4">{variant ? t(`types.${variant}.title`) : t('title')}</h1>
        <p className="lead mt-5">{variant ? t(`types.${variant}.lead`) : t('lead')}</p>
        {ref && /^[\w-]{1,40}$/.test(ref) && (
          <p className="mt-4 font-mono text-sm text-teal-soft" dir="ltr">
            {t('ref', { ref })}
          </p>
        )}
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/">{t('home')}</ButtonLink>
          <a href={whatsappUrl(undefined, site.whatsapp)} target="_blank" rel="noopener noreferrer" className={buttonClass('outline')}>
            <Icon name="whatsapp" className="h-4 w-4" /> {t('whatsapp')}
          </a>
        </div>
      </div>
    </section>
  )
}
