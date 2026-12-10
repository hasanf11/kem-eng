'use client'

import { useTranslations } from 'next-intl'
import { cn } from '@/lib/cn'
import { site } from '@/lib/site'

/** Calls to action in the menu bar. */
export function HeaderActions({ stacked = false }: { stacked?: boolean }) {
  const t = useTranslations('nav')
  return (
    <div className={cn('flex gap-2', stacked && 'flex-col')}>
      <a
        href={`mailto:${site.email}`}
        className="inline-flex items-center justify-center rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_30px_-8px_#1fa3b3] transition hover:bg-teal-bright"
      >
        {t('startProject')}
      </a>
    </div>
  )
}
