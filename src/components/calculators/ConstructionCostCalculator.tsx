'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useMemo, useState } from 'react'
import { disciplineByCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { type CostInput, estimateConstruction, formatMoney, formatNumber } from '@/lib/calculators/estimate'
import { costQuery } from '@/lib/calculators/params'
import { costDisciplines, type CostDiscipline, type Rates, specLevels } from '@/lib/calculators/rates'
import { AreaInput, Breakdown, DisciplineToggles, LocationPicker, OptionCards, TypeSelect } from './controls'
import { Disclaimer, ResultActions } from './ResultActions'

type Input = Required<CostInput>

export function ConstructionCostCalculator({ rates, initial, sampleRates }: { rates: Rates; initial: Input; sampleRates: boolean }) {
  const t = useTranslations('calc')
  const locale = useLocale()
  const [input, setInput] = useState<Input>(initial)
  const set = <K extends keyof Input>(k: K, v: Input[K]) => setInput((s) => ({ ...s, [k]: v }))

  const result = useMemo(() => estimateConstruction(rates, input), [rates, input])
  const query = costQuery(input)
  const money = (v: number) => formatMoney(v, rates.currency, locale)
  const range = `${money(result.total.low)} – ${money(result.total.high)}`

  useEffect(() => {
    window.history.replaceState(window.history.state, '', `${window.location.pathname}?${query}`)
  }, [query])

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="card grid content-start gap-8 p-6 sm:p-8 lg:col-span-7 lg:self-start">
        <TypeSelect value={input.type} onChange={(v) => set('type', v)} />
        <AreaInput value={input.area} onChange={(v) => set('area', v)} />
        <LocationPicker value={input.location} onChange={(v) => set('location', v)} />
        <OptionCards
          legend={t('spec')}
          value={input.spec}
          onChange={(v) => set('spec', v)}
          options={specLevels.map((s) => ({ value: s, title: t(`specs.${s}`), text: t(`costCalc.specText.${s}`) }))}
        />
        <DisciplineToggles<CostDiscipline>
          value={input.disciplines}
          onChange={(v) => set('disciplines', v)}
          options={costDisciplines.map((c) => ({ value: c, label: tr(disciplineByCode[c].name, locale), color: disciplineByCode[c].color }))}
        />
      </div>

      <aside className="lg:col-span-5">
        <div className="grid gap-6 lg:sticky lg:top-28">
          <div className="rounded-[var(--radius-card)] border border-teal-bright/30 bg-gradient-to-br from-teal/20 via-ink to-ink p-6 sm:p-8" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-soft">{t('costRange')}</p>
              {sampleRates && <span className="sample-badge">{t('sampleRates')}</span>}
            </div>
            <p className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl" dir="ltr">
              <span className="whitespace-nowrap">{money(result.total.low)}</span> – <span className="whitespace-nowrap">{money(result.total.high)}</span>
            </p>
            <p className="mt-2 text-sm text-mist" dir="ltr">
              {money(result.perM2.low)} – {money(result.perM2.high)} {t('perM2')}
            </p>
            <div className="mt-8">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-mist">{t('byDiscipline')}</p>
              <Breakdown
                rows={result.byDiscipline.map((d) => ({
                  key: d.code,
                  label: `${tr(disciplineByCode[d.code].name, locale)} · ${Math.round(d.share * 100)}%`,
                  color: disciplineByCode[d.code].color,
                  share: d.share,
                  value: `${money(d.range.low)} – ${money(d.range.high)}`,
                }))}
              />
            </div>
          </div>

          <div className="card grid gap-4 p-6 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-mist">{t('costCalc.includedTitle')}</p>
              <ul className="mt-3 grid gap-2 text-paper">
                {(t.raw('costCalc.included') as string[]).map((x) => (
                  <li key={x} className="flex gap-2">
                    <span className="text-teal-bright">✓</span> {x}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-mist">{t('costCalc.excludedTitle')}</p>
              <ul className="mt-3 grid gap-2 text-mist">
                {(t.raw('costCalc.excluded') as string[]).map((x) => (
                  <li key={x} className="flex gap-2">
                    <span>–</span> {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ResultActions kind="cost" query={query} summary={t('costCalc.whatsappText', { type: t(`types.${input.type}`), area: formatNumber(input.area, locale), range })} />
          <Disclaimer />
        </div>
      </aside>
    </div>
  )
}
