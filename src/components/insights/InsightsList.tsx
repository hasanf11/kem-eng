'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { cn } from '@/lib/cn'
import { insightCategories, type InsightSummary } from '@/lib/insights/types'
import { InsightCard } from './InsightCard'

export function InsightsList({ insights }: { insights: InsightSummary[] }) {
  const t = useTranslations('insights')
  const [category, setCategory] = useState('')
  const used = insightCategories.filter((c) => insights.some((a) => a.category === c))
  const shown = useMemo(() => insights.filter((a) => !category || a.category === category), [insights, category])
  // One article left alone on the last row: the first one takes a full row instead.
  const wide = shown.length % 3 === 1
  const chip = (on: boolean) => cn('rounded-full border px-3.5 py-1.5 text-sm transition pointer-coarse:py-2.5', on ? 'border-teal bg-teal text-on-teal' : 'border-line text-mist hover:border-white/30 hover:text-white')
  return (
    <div>
      {used.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('filter')}>
          <button type="button" aria-pressed={!category} onClick={() => setCategory('')} className={chip(!category)}>
            {t('all')}
          </button>
          {used.map((c) => (
            <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={chip(category === c)}>
              {t(`categories.${c}`)}
            </button>
          ))}
        </div>
      )}
      <h2 className="sr-only">{t('eyebrow')}</h2>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((a, i) => (
          <li key={a.id} className={cn(wide && i === 0 && 'lg:col-span-3')}>
            <InsightCard insight={a} wide={wide && i === 0} />
          </li>
        ))}
      </ul>
    </div>
  )
}
