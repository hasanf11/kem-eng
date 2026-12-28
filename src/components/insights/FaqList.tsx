'use client'

import { useTranslations } from 'next-intl'
import { useId, useMemo, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { type Faq, faqCategories } from '@/lib/insights/types'

const normalize = (s: string) => s.toLocaleLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const t = useTranslations('faq')
  const tc = useTranslations('common')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const searchId = useId()

  const shown = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean)
    return faqs.filter((f) => {
      if (category && f.category !== category) return false
      const hay = normalize(`${f.question} ${f.answer}`)
      return words.every((w) => hay.includes(w))
    })
  }, [faqs, query, category])
  const groups = faqCategories.map((c) => ({ c, items: shown.filter((f) => f.category === c) })).filter((g) => g.items.length)
  const used = faqCategories.filter((c) => faqs.some((f) => f.category === c))
  const chip = (on: boolean) => cn('rounded-full border px-3.5 py-1.5 text-sm transition pointer-coarse:py-2.5', on ? 'border-teal bg-teal text-on-teal' : 'border-line text-mist hover:border-white/30 hover:text-white')

  return (
    <div>
      <div className="relative max-w-xl">
        <label htmlFor={searchId} className="sr-only">{t('search')}</label>
        <Icon name="search" className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-mist" />
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search')}
          className="w-full rounded-full border border-line bg-ink py-3 pe-4 ps-12 text-white placeholder:text-mist focus:border-teal focus:outline-none"
        />
      </div>
      {used.length > 1 && (
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={t('filter')}>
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
      <p className="sr-only" aria-live="polite">{t('count', { count: shown.length })}</p>
      {groups.length ? (
        <div className="mt-10 space-y-12">
          {groups.map(({ c, items }) => (
            <section key={c} aria-labelledby={`faq-${c}`}>
              <h2 id={`faq-${c}`} className="font-display text-xl font-semibold text-white">{t(`categories.${c}`)}</h2>
              <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-ink">
                {items.map((f) => (
                  <details key={f.id} className="group px-6 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-start font-medium text-white">
                      <span>
                        {f.question}
                        {f.sample && <span className="sample-badge ms-2 align-middle">{tc('sample')}</span>}
                      </span>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-mist transition group-open:rotate-45" aria-hidden="true">
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                      </span>
                    </summary>
                    <div className="space-y-3 pb-6 text-mist leading-relaxed">
                      {f.answer.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-10 rounded-2xl border border-line p-8 text-center text-mist">{t('none')}</p>
      )}
    </div>
  )
}
