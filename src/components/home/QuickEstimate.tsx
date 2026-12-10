'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useId, useMemo, useState } from 'react'
import { cn } from '@/lib/cn'
import { estimateConstruction, estimateDesignFee, formatMoney, formatNumber } from '@/lib/calculators/estimate'
import { type LocationKey, locations, type ProjectType, projectTypes, type Rates } from '@/lib/calculators/rates'
import { disciplines } from '@/content/disciplines'

type Tab = 'fee' | 'cost'

export function QuickEstimate({ rates, fullCalcLinks }: { rates: Rates; fullCalcLinks?: { fee?: React.ReactNode; cost?: React.ReactNode } }) {
  const t = useTranslations()
  const locale = useLocale()
  const id = useId()
  const [tab, setTab] = useState<Tab>('fee')
  const [type, setType] = useState<ProjectType>('residential')
  const [area, setArea] = useState(5000)
  const [location, setLocation] = useState<LocationKey>('lebanon')

  const result = useMemo(() => {
    if (tab === 'fee') {
      const r = estimateDesignFee(rates, { type, area, location, scope: 'full', disciplines: disciplines.map((d) => d.code) })
      return { total: r.total, perM2: null }
    }
    const r = estimateConstruction(rates, { type, area, location, spec: 'standard' })
    return { total: r.total, perM2: r.perM2 }
  }, [tab, type, area, location, rates])

  const money = (v: number) => formatMoney(v, rates.currency, locale)

  return (
    <div className="card overflow-hidden">
      <div role="tablist" className="flex border-b border-line">
        {(['fee', 'cost'] as const).map((k) => (
          <button
            key={k}
            role="tab"
            type="button"
            aria-selected={tab === k}
            aria-controls={`${id}-panel`}
            onClick={() => setTab(k)}
            className={cn(
              'flex-1 px-4 py-4 text-sm font-semibold transition',
              tab === k ? 'bg-teal/15 text-white shadow-[inset_0_-2px_0_#1fa3b3]' : 'text-mist hover:text-white',
            )}
          >
            {t(`hub.tabs.${k}`)}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" className="grid gap-6 p-6 sm:p-8">
        <label className="grid gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-mist">{t('calc.projectType')}</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ProjectType)}
            className="rounded-xl border border-line bg-night px-4 py-3 text-sm text-white focus:border-teal-bright"
          >
            {projectTypes.map((p) => (
              <option key={p} value={p}>
                {t(`calc.types.${p}`)}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2">
          <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-mist">
            {t('calc.area')}
            <span className="font-display text-base normal-case tracking-normal text-white" dir="ltr">
              {formatNumber(area, locale)} {t('calc.areaUnit')}
            </span>
          </span>
          <input
            type="range"
            min={200}
            max={100000}
            step={100}
            value={area}
            onChange={(e) => setArea(Number(e.target.value))}
            className="accent-teal-bright"
          />
        </label>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-mist">{t('calc.location')}</legend>
          <div className="grid grid-cols-3 gap-2">
            {locations.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={location === l}
                onClick={() => setLocation(l)}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-sm font-medium transition',
                  location === l ? 'border-teal-bright bg-teal/20 text-white' : 'border-line text-mist hover:text-white',
                )}
              >
                {t(`calc.locations.${l}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="rounded-2xl border border-teal-bright/30 bg-gradient-to-br from-teal/20 to-transparent p-5" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-soft">{tab === 'fee' ? t('calc.feeRange') : t('calc.costRange')}</p>
          <p className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl" dir="ltr">
            {money(result.total.low)} – {money(result.total.high)}
          </p>
          {result.perM2 && (
            <p className="mt-1 text-sm text-mist" dir="ltr">
              {money(result.perM2.low)} – {money(result.perM2.high)} {t('calc.perM2')}
            </p>
          )}
        </div>
        {fullCalcLinks?.[tab]}
        <p className="text-xs leading-relaxed text-mist/80">{t('calc.disclaimer')}</p>
      </div>
    </div>
  )
}
