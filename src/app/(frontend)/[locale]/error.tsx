'use client'

import * as Sentry from '@sentry/nextjs'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { ButtonLink, buttonClass } from '@/components/ui/Button'

/** Shown when a page fails to render; the error is reported to Sentry when it is set up. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations('error')
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])
  return (
    <section className="grid-bg relative flex min-h-[80dvh] items-center pt-24">
      <div className="container-kem">
        <p className="eyebrow">{t('eyebrow')}</p>
        <h1 className="heading-lg mt-4">{t('title')}</h1>
        <p className="lead mt-4 max-w-xl">{t('lead')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={() => retry()} className={buttonClass('primary')}>
            {t('retry')}
          </button>
          <ButtonLink href="/" variant="outline">
            {t('home')}
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
