'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useMemo, useState } from 'react'
import { type DisciplineCode, disciplineByCode, disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { estimateDesignFee, type FeeInput, formatMoney, formatNumber } from '@/lib/calculators/estimate'
import { feeQuery } from '@/lib/calculators/params'
import { designScopes, type Rates } from '@/lib/calculators/rates'
import { AreaInput, Breakdown, DisciplineToggles, LocationPicker, OptionCards, TypeSelect } from './controls'
import { Disclaimer, ResultActions } from './ResultActions'

export function DesignFeeCalculator({ rates, initial, sampleRates }: { rates: Rates; initial: FeeInput; sampleRates: boolean }) {
  const t = useTranslations('calc')
  const locale = useLocale()
  const [input, setInput] = useState<FeeInput>(initial)
  const set = <K extends keyof FeeInput>(k: K, v: FeeInput[K]) => setInput((s) => ({ ...s, [k]: v }))

  const result = useMemo(() => estimateDesignFee(rates, input), [rates, input])
  const query = feeQuery(input)
  const money = (v: number) => formatMoney(v, rates.currency, locale)
  const range = `${money(result.total.low)} – ${money(result.total.high)}`

  // Keep the address bar in step so the result can be bookmarked or shared.
  useEffect(() => {
    const url = `${window.location.pathname}?${query}`
    window.history.replaceState(window.history.state, '', url)
  }, [query])

  const included = t.raw(`feeCalc.includes.${input.scope}`) as string[]
  const hasES = input.disciplines.includes('ES')

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="card grid content-start gap-8 p-6 sm:p-8 lg:col-span-7 lg:self-start">
        <TypeSelect value={input.type} onChange={(v) => set('type', v)} />
        <AreaInput value={input.area} onChange={(v) => set('area', v)} />
        <LocationPicker value={input.location} onChange={(v) => set('location', v)} />
        <OptionCards
          legend={t('scope')}
          value={input.scope}
          onChange={(v) => set('scope', v)}
          options={designScopes.map((s) => ({ value: s, title: t(`scopes.${s}`), text: t(`feeCalc.scopeText.${s}`) }))}
        />
        <DisciplineToggles<DisciplineCode>
          value={input.disciplines}
          onChange={(v) => set('disciplines', v)}
          options={disciplines.map((d) => ({ value: d.code, label: tr(d.name, locale), color: d.color }))}
        />
      </div>

      <aside className="lg:col-span-5">
        <div className="grid gap-6 lg:sticky lg:top-28">
          <div className="rounded-[var(--radius-card)] border border-teal-bright/30 bg-gradient-to-br from-teal/20 via-ink to-ink p-6 sm:p-8" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-soft">{t('feeRange')}</p>
              {sampleRates && <span className="sample-badge">{t('sampleRates')}</span>}
            </div>
            <p className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl" dir="ltr">
              <span className="whitespace-nowrap">{money(result.total.low)}</span> – <span className="whitespace-nowrap">{money(result.total.high)}</span>
            </p>
            <p className="mt-2 text-sm text-mist" dir="ltr">
              {money(result.total.low / input.area)} – {money(result.total.high / input.area)} {t('perM2')}
            </p>
            <div className="mt-8">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-mist">{t('byDiscipline')}</p>
              <Breakdown
                rows={result.byDiscipline.map((d) => ({
                  key: d.code,
                  label: tr(disciplineByCode[d.code].name, locale),
                  color: disciplineByCode[d.code].color,
                  share: d.range.high,
                  value: `${money(d.range.low)} – ${money(d.range.high)}`,
                }))}
              />
              {hasES && <p className="mt-4 text-xs text-mist">{t('feeCalc.esNote')}</p>}
            </div>
          </div>

          <div className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-mist">{t('feeCalc.includedTitle')}</p>
            <ul className="mt-3 grid gap-2 text-sm text-paper">
              {included.map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="text-teal-bright">✓</span> {x}
                </li>
              ))}
            </ul>
          </div>

          <ResultActions kind="fee" query={query} summary={t('feeCalc.whatsappText', { type: t(`types.${input.type}`), area: formatNumber(input.area, locale), range })} />
          <Disclaimer />
        </div>
      </aside>
    </div>
  )
}
