import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { AuthCallback } from '@/components/portal/AuthCallback'
import { resolveLocale, type LocaleParams } from '@/i18n/params'

export const metadata: Metadata = { title: 'Client portal' }

export default async function PortalAuthPage({ params }: LocaleParams) {
  await resolveLocale(params)
  const t = await getTranslations('portal')
  return (
    <div className="container-kem max-w-lg">
      <p className="eyebrow">{t('title')}</p>
      <div className="card mt-6 p-6 sm:p-8">
        <AuthCallback />
      </div>
    </div>
  )
}
