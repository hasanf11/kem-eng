import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ButtonLink, buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import { Link } from '@/i18n/navigation'
import { isStagePreview } from '@/lib/stage'

export const metadata: Metadata = { robots: { index: false, follow: false } }

/** Shown in the preview build for every page that is not open yet. */
export default async function ComingSoonPage({ params }: LocaleParams) {
  if (!isStagePreview()) notFound()
  await resolveLocale(params)
  const t = await getTranslations('comingSoon')
  return (
    <section className="grid-bg relative isolate flex min-h-[80dvh] items-center overflow-hidden pt-28">
      <div className="absolute -top-40 left-1/2 -z-10 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-teal/20 blur-[140px]" />
      <div className="container-kem">
        <p className="eyebrow">{t('eyebrow')}</p>
        <h1 className="heading-lg mt-4 max-w-3xl text-white">{t('title')}</h1>
        <p className="lead mt-4 max-w-xl">{t('lead')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/services">
            {t('services')} <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
          </ButtonLink>
          <Link href="/" className={buttonClass('outline')}>
            {t('home')}
          </Link>
        </div>
      </div>
    </section>
  )
}
