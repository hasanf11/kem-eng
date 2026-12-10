import 'server-only'
import { cache } from 'react'
import { getPayloadClient } from '@/lib/server/payload'
import { costDisciplines, defaultRates, designScopes, locations, projectTypes, type Rates, specLevels } from './rates'

type Doc = Record<string, unknown> | null | undefined
const at = (doc: Doc, ...path: string[]): unknown => path.reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), doc)
const pos = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback)
const keyed = <K extends string>(keys: readonly K[], pick: (k: K) => number) => Object.fromEntries(keys.map((k) => [k, pick(k)])) as Record<K, number>

/** Rates from the admin's "Calculator rates" settings, filled in with the defaults where missing. */
export function ratesFromSettings(doc: Doc): Rates {
  const costPerM2 = {} as Rates['costPerM2']
  const split = {} as Rates['split']
  for (const type of projectTypes) {
    const low = pos(at(doc, 'types', type, 'low'), defaultRates.costPerM2[type].low)
    const high = pos(at(doc, 'types', type, 'high'), defaultRates.costPerM2[type].high)
    costPerM2[type] = { low: Math.min(low, high), high: Math.max(low, high) }
    // Admin enters percentages; scale them so the shares always add up to 1.
    const raw = keyed(costDisciplines, (d) => pos(at(doc, 'types', type, d), defaultRates.split[type][d] * 100))
    const total = Object.values(raw).reduce((a, b) => a + b, 0)
    split[type] = total > 0 ? keyed(costDisciplines, (d) => raw[d] / total) : defaultRates.split[type]
  }
  const feeLow = pos(at(doc, 'fee', 'low'), defaultRates.feeRate.low * 100) / 100
  const feeHigh = pos(at(doc, 'fee', 'high'), defaultRates.feeRate.high * 100) / 100
  const currency = at(doc, 'currency')
  return {
    currency: typeof currency === 'string' && /^[A-Za-z]{3}$/.test(currency.trim()) ? currency.trim().toUpperCase() : defaultRates.currency,
    costPerM2,
    split,
    locationFactor: keyed(locations, (k) => pos(at(doc, 'location', k), defaultRates.locationFactor[k])),
    specFactor: keyed(specLevels, (k) => pos(at(doc, 'spec', k), defaultRates.specFactor[k])),
    feeRate: { low: Math.min(feeLow, feeHigh), high: Math.max(feeLow, feeHigh) },
    scopeFactor: keyed(designScopes, (k) => pos(at(doc, 'scope', k), defaultRates.scopeFactor[k])),
    minimumFee: pos(at(doc, 'minimumFee'), defaultRates.minimumFee),
    minimumFeePerM2: pos(at(doc, 'minimumFeePerM2'), defaultRates.minimumFeePerM2),
  }
}

/** Current calculator rates, and whether they are still unconfirmed sample figures. */
export const getRates = cache(async (): Promise<{ rates: Rates; sample: boolean }> => {
  try {
    const payload = await getPayloadClient()
    if (!payload) return { rates: defaultRates, sample: true }
    const doc = (await payload.findGlobal({ slug: 'calculator-rates', depth: 0 })) as unknown as Doc
    return { rates: ratesFromSettings(doc), sample: !at(doc, 'confirmed') }
  } catch (err) {
    console.error('[rates] falling back to defaults', err)
    return { rates: defaultRates, sample: true }
  }
})
