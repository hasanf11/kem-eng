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
  return {
    total,
    perM2,
    byDiscipline: chosen.map((code) => ({
      code,
      share: split[code] / share,
      range: { low: base.low * factor * split[code] * input.area, high: base.high * factor * split[code] * input.area },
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
  const step = v >= 100000 ? 1000 : v >= 10000 ? 500 : 50
  return Math.round(v / step) * step
}

export function formatMoney(v: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-LB-u-nu-latn' : locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(v)
}
