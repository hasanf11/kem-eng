import type { DisciplineCode } from './disciplines'
import { type LocalizedText, tr } from './types'
import type { LocationKey, ProjectType } from '@/lib/calculators/rates'

export type ProjectStatus = 'completed' | 'construction' | 'design'

export type ProjectImage = { url: string; alt: string; width?: number; height?: number }

export type Project = {
  slug: string
  title: LocalizedText
  sector: ProjectType
  region: LocationKey
  country: LocalizedText
  city: LocalizedText
  year?: number
  areaM2?: number
  floors?: number
  status: ProjectStatus
  disciplines: DisciplineCode[]
  services: LocalizedText[]
  summary: LocalizedText
  description: LocalizedText[]
  highlights: { label: LocalizedText; value: string }[]
  cover?: ProjectImage | null
  gallery: ProjectImage[]
  videoUrl?: string | null
  videoPoster?: string | null
  /** True for videos taller than they are wide. */
  /** Width divided by height, for portrait videos. */
  videoRatio?: number
  featured?: boolean
  /** Which interactive 3D case study, if any, belongs to this project. */
  caseStudy?: 'tower' | 'hospital' | 'resort' | null
  /** Sample projects show how the 3D case studies work; they are marked as samples. */
  sample?: boolean
  /** From before KEM was founded: earlier experience of its engineers. */
  earlier?: boolean
}

const L = (en: string): LocalizedText => ({ en })

/** Sample projects that carry the interactive 3D case studies. */
export const sampleProjects: Project[] = [
  {
    slug: 'waterfront-residential-tower',
    title: L('Waterfront residential tower'),
    sector: 'residential',
    region: 'lebanon',
    country: L('Lebanon'),
    city: L('Beirut'),
    year: 2023,
    areaM2: 38000,
    floors: 28,
    status: 'completed',
    disciplines: ['HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES'],
    services: [L('Full MEP design'), L('BIM coordination'), L('Site supervision')],
    summary: L('A 28-storey residential tower with VRF cooling, full standby power and a KNX smart home package in every apartment.'),
    description: [
      L('The tower combines 160 apartments, a podium with amenities and three basement levels of parking. KEM designed all MEP systems, from the MV substation to the KNX controls in each unit.'),
      L('Intermittent mains water and grid power drove the design: the building holds two days of water storage, booster sets for three pressure zones and synchronised generators covering 100% of essential loads.'),
    ],
    highlights: [
      { label: L('Floors'), value: '28' },
      { label: L('Apartments'), value: '160' },
      { label: L('Standby power'), value: '2 × 1,250 kVA' },
    ],
    gallery: [],
    featured: true,
    caseStudy: 'tower',
    sample: true,
  },
  {
    slug: 'general-hospital-extension',
    title: L('General hospital extension'),
    sector: 'hospital',
    region: 'lebanon',
    country: L('Lebanon'),
    city: L('Mount Lebanon'),
    year: 2022,
    areaM2: 14500,
    floors: 6,
    status: 'completed',
    disciplines: ['HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP'],
    services: [L('Full MEP design'), L('Medical gas design'), L('Testing and commissioning')],
    summary: L('A six-floor extension with operating theatres, ICU and imaging, designed to healthcare ventilation and medical gas standards.'),
    description: [
      L('KEM designed the extension while the existing hospital stayed fully operational, phasing every tie-in to avoid shutdowns.'),
      L('Operating theatres use dedicated AHUs with HEPA filtration and pressure cascades; the medical gas system follows HTM 02-01 with full alarm monitoring.'),
    ],
    highlights: [
      { label: L('Operating theatres'), value: '6' },
      { label: L('ICU beds'), value: '24' },
      { label: L('Fresh air'), value: '100%' },
    ],
    gallery: [],
    featured: true,
    caseStudy: 'hospital',
    sample: true,
  },
  {
    slug: 'red-sea-resort',
    title: L('Beach resort and villas'),
    sector: 'hotel',
    region: 'gulf',
    country: L('Saudi Arabia'),
    city: L('Red Sea coast'),
    year: 2024,
    areaM2: 52000,
    status: 'construction',
    disciplines: ['HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'ES'],
    services: [L('Detailed MEP design'), L('BIM and shop drawings')],
    summary: L('A 220-key resort with beach villas, a central chilled water plant, sewage treatment and solar hot water.'),
    description: [
      L('Remote coastal sites need self-sufficient infrastructure. KEM designed the central energy centre, sewage treatment with irrigation reuse and a solar thermal field for hot water.'),
      L('All systems were modelled in Revit MEP and coordinated with the architect and landscape teams before tender.'),
    ],
    highlights: [
      { label: L('Keys'), value: '220' },
      { label: L('Chilled water plant'), value: '2,400 TR' },
      { label: L('Water reuse'), value: '100% STP effluent' },
    ],
    gallery: [],
    featured: true,
    caseStudy: 'resort',
    sample: true,
  },
]

/** Where a project is, in the page language: city and country, skipping what is not known. */
export function placeOf(p: Pick<Project, 'city' | 'country'>, locale: string) {
  return [tr(p.city, locale), tr(p.country, locale)].filter(Boolean).join(locale === 'ar' ? '، ' : ', ')
}
