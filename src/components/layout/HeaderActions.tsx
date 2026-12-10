'use client'

import { useTranslations } from 'next-intl'
import { cn } from '@/lib/cn'
import { Link } from '@/i18n/navigation'

/** Calls to action in the menu bar. */
export function HeaderActions({ stacked = false }: { stacked?: boolean }) {
  const t = useTranslations('nav')
  return (
    <div className={cn('flex gap-2', stacked && 'flex-col')}>
      <Link
        href="/start-project"
        className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-teal px-4 xl:px-5 py-2.5 text-sm font-semibold text-on-teal shadow-[0_0_30px_-8px_#1fa3b3] transition hover:bg-teal-bright"
      >
        {t('startProject')}
      </Link>
    </div>
  )
}
