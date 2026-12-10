import type { DisciplineCode } from '@/content/disciplines'

/**
 * Calculator rates. These defaults are SAMPLE figures for budgeting only;
 * KEM replaces them from the admin dashboard.
 */

export const projectTypes = ['residential', 'office', 'hotel', 'hospital', 'retail', 'industrial', 'education', 'mixedUse'] as const
export type ProjectType = (typeof projectTypes)[number]

export const locations = ['lebanon', 'gulf', 'africa'] as const
export type LocationKey = (typeof locations)[number]

export const designScopes = ['concept', 'full', 'fullBim', 'fullSupervision'] as const
export type DesignScope = (typeof designScopes)[number]

export const specLevels = ['standard', 'premium', 'luxury'] as const
export type SpecLevel = (typeof specLevels)[number]

/** Disciplines that carry a construction cost (engineering services do not). */
export const costDisciplines = ['HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP'] as const satisfies readonly DisciplineCode[]
export type CostDiscipline = (typeof costDisciplines)[number]

export type Rates = {
  currency: string
  /** MEP supply and installation cost per m², low and high, in currency units. */
  costPerM2: Record<ProjectType, { low: number; high: number }>
  /** Share of the MEP cost per discipline, per project type (sums to 1). */
  split: Record<ProjectType, Record<CostDiscipline, number>>
  locationFactor: Record<LocationKey, number>
  specFactor: Record<SpecLevel, number>
  /** Design fee as a share of the MEP construction cost, for full design. */
  feeRate: { low: number; high: number }
  scopeFactor: Record<DesignScope, number>
  minimumFee: number
  /** Unit rate a design fee never goes below, per m². */
  minimumFeePerM2: number
}

const split = (HV: number, PL: number, FF: number, EL: number, LC: number, BM: number, SP: number) => ({ HV, PL, FF, EL, LC, BM, SP })

export const defaultRates: Rates = {
  currency: 'USD',
  costPerM2: {
    residential: { low: 95, high: 150 },
    office: { low: 140, high: 210 },
    hotel: { low: 210, high: 320 },
    hospital: { low: 290, high: 450 },
    retail: { low: 150, high: 230 },
    industrial: { low: 70, high: 120 },
    education: { low: 130, high: 190 },
    mixedUse: { low: 160, high: 240 },
  },
  split: {
    residential: split(0.3, 0.22, 0.08, 0.27, 0.08, 0.02, 0.03),
    office: split(0.36, 0.1, 0.09, 0.26, 0.11, 0.05, 0.03),
    hotel: split(0.33, 0.17, 0.08, 0.24, 0.1, 0.04, 0.04),
    hospital: split(0.34, 0.13, 0.07, 0.24, 0.1, 0.04, 0.08),
    retail: split(0.37, 0.09, 0.11, 0.26, 0.1, 0.04, 0.03),
    industrial: split(0.28, 0.12, 0.16, 0.32, 0.07, 0.03, 0.02),
    education: split(0.33, 0.14, 0.09, 0.27, 0.11, 0.04, 0.02),
    mixedUse: split(0.34, 0.15, 0.09, 0.25, 0.1, 0.04, 0.03),
  },
  locationFactor: { lebanon: 1, gulf: 1.28, africa: 1.18 },
  specFactor: { standard: 1, premium: 1.2, luxury: 1.45 },
  feeRate: { low: 0.04, high: 0.06 },
  scopeFactor: { concept: 0.3, full: 1, fullBim: 1.3, fullSupervision: 1.55 },
  minimumFee: 3000,
  minimumFeePerM2: 1.5,
}
