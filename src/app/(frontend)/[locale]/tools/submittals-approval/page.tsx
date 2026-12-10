import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ServicePage } from '@/components/services/ServicePage'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { pageMetadata } from '@/lib/metadata'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'servicePages.submittals' })
  return pageMetadata({ locale, path: '/tools/submittals-approval', title: t('meta.title'), description: t('meta.description') })
}

export default async function SubmittalsApprovalPage({ params }: LocaleParams) {
  await resolveLocale(params)
  return <ServicePage service="submittals" />
}
