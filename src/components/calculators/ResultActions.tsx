'use client'

import { useLocale, useTranslations } from 'next-intl'
import { buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Link } from '@/i18n/navigation'
import { useWhatsapp } from '@/components/providers/SiteProvider'

/** PDF download, a formal request to KEM and WhatsApp, under every calculator result. */
export function ResultActions({ kind, query, summary }: { kind: 'fee' | 'cost'; query: string; summary: string }) {
  const t = useTranslations('calc')
  const whatsappUrl = useWhatsapp()
  const locale = useLocale()
  return (
    <div className="grid gap-2">
      <Link href={`/start-project?from=${kind}&${query}`} className={buttonClass('primary', 'justify-center')}>
        {t('requestProposal')}
      </Link>
      <div className="grid grid-cols-2 gap-2">
        <a href={`/api/calculators/pdf?kind=${kind}&locale=${locale}&${query}`} className={buttonClass('outline', 'justify-center')} download>
          <Icon name="download" className="h-4 w-4" /> {t('downloadPdf')}
        </a>
        <a href={whatsappUrl(summary)} target="_blank" rel="noopener noreferrer" className={buttonClass('outline', 'justify-center')}>
          <Icon name="whatsapp" className="h-4 w-4" /> {t('whatsapp')}
        </a>
      </div>
    </div>
  )
}

export function Disclaimer() {
  const t = useTranslations('calc')
  return (
    <div className="flex gap-3 rounded-xl border border-amber-300/25 bg-amber-300/5 p-4 text-xs leading-relaxed text-amber-100/90" role="note">
      <span aria-hidden className="mt-0.5 font-bold text-amber-300">!</span>
      <p>
        {t('disclaimer')}{' '}
        <Link href="/legal/disclaimer" className="underline hover:text-white">{t('disclaimerMore')}</Link>
      </p>
    </div>
  )
}
