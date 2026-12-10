import type { DisciplineCode } from './disciplines'
import type { LocalizedText } from './types'
import type { LocationKey, ProjectType } from '@/lib/calculators/rates'

export type ProjectStatus = 'completed' | 'construction' | 'design'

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
  cover?: { url: string; alt: string } | null
  gallery: { url: string; alt: string }[]
  videoUrl?: string | null
  featured?: boolean
  /** Which interactive 3D case study, if any, belongs to this project. */
  caseStudy?: 'tower' | 'hospital' | 'resort' | null
  /** Sample projects are placeholders until KEM adds its portfolio in the admin. */
  sample?: boolean
}

const L = (en: string): LocalizedText => ({ en })

/** SAMPLE portfolio: replace from the admin dashboard (Content › Portfolio). */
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
  {
    slug: 'corporate-headquarters',
    title: L('Corporate headquarters'),
    sector: 'office',
    region: 'gulf',
    country: L('United Arab Emirates'),
    city: L('Dubai'),
    year: 2021,
    areaM2: 24000,
    floors: 14,
    status: 'completed',
    disciplines: ['HV', 'EL', 'LC', 'BM', 'ES'],
    services: [L('Design review'), L('BIM coordination'), L('Shop drawings')],
    summary: L('BIM coordination and shop drawings for a 14-floor headquarters with chilled beams and a Siemens BMS.'),
    description: [L('KEM joined during construction to coordinate the MEP model and produce approved shop drawings for the contractor.')],
    highlights: [
      { label: L('Clashes resolved'), value: '1,900+' },
      { label: L('Shop drawings'), value: '340' },
    ],
    gallery: [],
    sample: true,
  },
  {
    slug: 'shopping-mall',
    title: L('Regional shopping mall'),
    sector: 'retail',
    region: 'africa',
    country: L('Ivory Coast'),
    city: L('Abidjan'),
    year: 2020,
    areaM2: 45000,
    status: 'completed',
    disciplines: ['HV', 'PL', 'FF', 'EL', 'LC'],
    services: [L('Full MEP design'), L('Tender evaluation')],
    summary: L('A two-level mall with a central chilled water plant, smoke control for the atrium and full sprinkler protection.'),
    description: [L('The mall combines a hypermarket, 120 shops and a food court. KEM designed MEP and evaluated contractor bids for the owner.')],
    highlights: [
      { label: L('Shops'), value: '120' },
      { label: L('Atrium smoke extract'), value: '180 m³/s' },
    ],
    gallery: [],
    sample: true,
  },
  {
    slug: 'logistics-warehouse',
    title: L('Logistics warehouse'),
    sector: 'industrial',
    region: 'africa',
    country: L('Nigeria'),
    city: L('Lagos'),
    year: 2022,
    areaM2: 30000,
    status: 'completed',
    disciplines: ['FF', 'EL', 'LC', 'PL'],
    services: [L('Fire protection design'), L('Electrical design'), L('Solar PV')],
    summary: L('ESFR sprinklers, a 1 MWp rooftop solar plant and high-bay LED lighting for a regional distribution centre.'),
    description: [L('Storage heights of 12 m called for ESFR sprinklers fed from a dedicated diesel fire pump set and fire water tank.')],
    highlights: [
      { label: L('Solar PV'), value: '1 MWp' },
      { label: L('Storage height'), value: '12 m' },
    ],
    gallery: [],
    sample: true,
  },
  {
    slug: 'international-school',
    title: L('International school campus'),
    sector: 'education',
    region: 'lebanon',
    country: L('Lebanon'),
    city: L('Metn'),
    year: 2019,
    areaM2: 18000,
    status: 'completed',
    disciplines: ['HV', 'PL', 'FF', 'EL', 'LC', 'BM'],
    services: [L('Full MEP design'), L('Site supervision')],
    summary: L('Classrooms, labs, a sports hall and a theatre, with demand-controlled ventilation and a campus-wide fire alarm network.'),
    description: [L('CO2-controlled fresh air keeps classrooms healthy while cutting energy use during partial occupancy.')],
    highlights: [{ label: L('Students'), value: '1,400' }],
    gallery: [],
    sample: true,
  },
  {
    slug: 'mixed-use-development',
    title: L('Mixed-use development'),
    sector: 'mixedUse',
    region: 'gulf',
    country: L('Qatar'),
    city: L('Doha'),
    year: 2025,
    areaM2: 61000,
    floors: 32,
    status: 'design',
    disciplines: ['HV', 'PL', 'FF', 'EL', 'LC', 'BM', 'SP', 'ES'],
    services: [L('Concept and detailed design'), L('BOQ and cost estimate')],
    summary: L('Retail podium, offices and serviced apartments in one 32-floor tower, with district cooling and a full BMS.'),
    description: [L('KEM is leading MEP design from concept, including the district cooling interface and the vertical transport study.')],
    highlights: [
      { label: L('Floors'), value: '32' },
      { label: L('District cooling'), value: '3,100 TR' },
    ],
    gallery: [],
    sample: true,
  },
  {
    slug: 'boutique-hotel-renovation',
    title: L('Boutique hotel renovation'),
    sector: 'hotel',
    region: 'lebanon',
    country: L('Lebanon'),
    city: L('Batroun'),
    year: 2023,
    areaM2: 6500,
    status: 'completed',
    disciplines: ['HV', 'PL', 'EL', 'BM'],
    services: [L('Independent engineering report'), L('MEP redesign')],
    summary: L('An independent review that cut the contractor’s MEP budget by 18% before a full redesign of a heritage hotel.'),
    description: [L('KEM’s second opinion found oversized plant and missing smoke control, then redesigned the services within the existing stone structure.')],
    highlights: [{ label: L('Budget saved'), value: '18%' }],
    gallery: [],
    sample: true,
  },
]
