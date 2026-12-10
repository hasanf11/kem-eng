import type { DisciplineCode } from '@/content/disciplines'
import {
  costDisciplines,
  type CostDiscipline,
  type DesignScope,
  type LocationKey,
  type ProjectType,
  type Rates,
  type SpecLevel,
} from './rates'

export type Range = { low: number; high: number }

export type CostInput = {
  type: ProjectType
  area: number
  location: LocationKey
  spec: SpecLevel
  disciplines?: CostDiscipline[]
}

export type CostResult = {
  total: Range
  perM2: Range
  byDiscipline: { code: CostDiscipline; share: number; range: Range }[]
}

export function estimateConstruction(rates: Rates, input: CostInput): CostResult {
  const base = rates.costPerM2[input.type]
  const factor = rates.locationFactor[input.location] * rates.specFactor[input.spec]
  const chosen = input.disciplines?.length ? input.disciplines : [...costDisciplines]
  const split = rates.split[input.type]
  const share = chosen.reduce((sum, d) => sum + split[d], 0)
  const perM2 = { low: base.low * factor * share, high: base.high * factor * share }
  const total = { low: perM2.low * input.area, high: perM2.high * input.area }
  // Budget figures are shown rounded: more digits would suggest a precision an early estimate does not have.
  return {
    total: { low: roundTo(total.low), high: roundTo(total.high) },
    perM2: { low: Math.round(perM2.low), high: Math.round(perM2.high) },
    byDiscipline: chosen.map((code) => ({
      code,
      share: split[code] / share,
      range: { low: roundTo(base.low * factor * split[code] * input.area), high: roundTo(base.high * factor * split[code] * input.area) },
    })),
  }
}

export type FeeInput = {
  type: ProjectType
  area: number
  location: LocationKey
  scope: DesignScope
  disciplines: DisciplineCode[]
}

export type FeeResult = {
  total: Range
  byDiscipline: { code: DisciplineCode; range: Range }[]
}

/** Engineering services (ES) are part of the fee itself, not a separate discipline cost. */
export function estimateDesignFee(rates: Rates, input: FeeInput): FeeResult {
  const costDisc = input.disciplines.filter((d): d is CostDiscipline => (costDisciplines as readonly string[]).includes(d))
  const chosen = costDisc.length ? costDisc : [...costDisciplines]
  const cost = estimateConstruction(rates, { type: input.type, area: input.area, location: input.location, spec: 'standard', disciplines: chosen })
  const scope = rates.scopeFactor[input.scope]
  const floor = Math.max(rates.minimumFee, rates.minimumFeePerM2 * input.area * scope)
  let low = Math.max(cost.total.low * rates.feeRate.low * scope, floor)
  let high = Math.max(cost.total.high * rates.feeRate.high * scope, floor * 1.3)
  if (high < low) high = low
  low = roundTo(low)
  high = roundTo(high)
  return {
    total: { low, high },
    byDiscipline: cost.byDiscipline.map((d) => ({ code: d.code, range: { low: roundTo(low * d.share), high: roundTo(high * d.share) } })),
  }
}

export function roundTo(v: number) {
  const step = v >= 1_000_000 ? 10_000 : v >= 100_000 ? 1000 : v >= 10_000 ? 500 : 50
  return Math.round(v / step) * step
}

/** Plain number in the visitor's locale (Western digits in Arabic, like the money figures). */
export function formatNumber(v: number, locale: string) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-LB-u-nu-latn' : locale).format(v)
}

export function formatMoney(v: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-LB-u-nu-latn' : locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(v)
}
