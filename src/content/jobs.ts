import type { DisciplineCode } from './disciplines'
import type { LocalizedText } from './types'

export type Job = {
  slug: string
  title: LocalizedText
  discipline: DisciplineCode
  summary: LocalizedText
  /** Sample openings are shown until KEM publishes real ones from the admin. */
  sample?: boolean
}

export const jobs: Job[] = [
  {
    slug: 'mechanical-design-engineer',
    discipline: 'HV',
    title: { en: 'Mechanical design engineer (HVAC and plumbing)' },
    summary: { en: 'Load calculations, equipment selection and design drawings for residential, commercial and healthcare projects.' },
    sample: true,
  },
  {
    slug: 'electrical-design-engineer',
    discipline: 'EL',
    title: { en: 'Electrical design engineer' },
    summary: { en: 'Power distribution, lighting, standby power and ELV design, with load schedules and single-line diagrams.' },
    sample: true,
  },
  {
    slug: 'bim-coordinator',
    discipline: 'ES',
    title: { en: 'BIM coordinator (Revit MEP)' },
    summary: { en: 'Model MEP systems, run clash detection and produce coordinated shop drawings.' },
    sample: true,
  },
]
