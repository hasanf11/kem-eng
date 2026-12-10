import { type DisciplineCode, disciplines } from '@/content/disciplines'
import type { CostInput, FeeInput } from './estimate'
import { costDisciplines, type CostDiscipline, designScopes, locations, projectTypes, specLevels } from './rates'

/** Calculator inputs travel in the URL so a result can be shared, printed or sent to KEM. */
type Query = Record<string, string | string[] | undefined> | URLSearchParams

function get(q: Query, key: string) {
  const v = q instanceof URLSearchParams ? q.get(key) : q[key]
  return (Array.isArray(v) ? v[0] : v) ?? undefined
}

function oneOf<T extends string>(list: readonly T[], v: string | undefined, fallback: T): T {
  return v && (list as readonly string[]).includes(v) ? (v as T) : fallback
}

export const AREA_MIN = 50
export const AREA_MAX = 1_000_000

export function clampArea(v: number) {
  if (!Number.isFinite(v)) return 5000
  return Math.min(AREA_MAX, Math.max(AREA_MIN, Math.round(v)))
}

function list<T extends string>(all: readonly T[], v: string | undefined): T[] {
  if (!v) return []
  const wanted = v.split(',')
  return all.filter((x) => wanted.includes(x))
}

const allCodes = disciplines.map((d) => d.code)

export function parseFeeQuery(q: Query): FeeInput {
  const chosen = list<DisciplineCode>(allCodes, get(q, 'd'))
  return {
    type: oneOf(projectTypes, get(q, 'type'), 'residential'),
    area: clampArea(Number(get(q, 'area') ?? 5000)),
    location: oneOf(locations, get(q, 'location'), 'lebanon'),
    scope: oneOf(designScopes, get(q, 'scope'), 'full'),
    disciplines: chosen.length ? chosen : allCodes,
  }
}

export function feeQuery(i: FeeInput) {
  return new URLSearchParams({ type: i.type, area: String(i.area), location: i.location, scope: i.scope, d: i.disciplines.join(',') }).toString()
}

export function parseCostQuery(q: Query): Required<CostInput> {
  const chosen = list<CostDiscipline>(costDisciplines, get(q, 'd'))
  return {
    type: oneOf(projectTypes, get(q, 'type'), 'residential'),
    area: clampArea(Number(get(q, 'area') ?? 5000)),
    location: oneOf(locations, get(q, 'location'), 'lebanon'),
    spec: oneOf(specLevels, get(q, 'spec'), 'standard'),
    disciplines: chosen.length ? chosen : [...costDisciplines],
  }
}

export function costQuery(i: Required<CostInput>) {
  return new URLSearchParams({ type: i.type, area: String(i.area), location: i.location, spec: i.spec, d: i.disciplines.join(',') }).toString()
}
