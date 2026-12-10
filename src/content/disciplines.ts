import type { LocalizedText } from './types'

/**
 * KEM MEP Systems Schedule: 8 disciplines and 49 systems.
 * Codes are KEM's own and are used across the site, the admin and reports.
 */
export type DisciplineCode = 'HV' | 'PL' | 'FF' | 'EL' | 'LC' | 'BM' | 'SP' | 'ES'

export type Discipline = {
  code: DisciplineCode
  slug: string
  color: string
  name: LocalizedText
}

export type SystemItem = {
  code: string
  slug: string
  discipline: DisciplineCode
  name: LocalizedText
}

export const disciplines: Discipline[] = [
  { code: 'HV', slug: 'hvac', color: '#38bdf8', name: { en: 'HVAC' } },
  { code: 'PL', slug: 'plumbing', color: '#3b82f6', name: { en: 'Plumbing' } },
  { code: 'FF', slug: 'firefighting', color: '#ef4444', name: { en: 'Firefighting' } },
  { code: 'EL', slug: 'electrical', color: '#f59e0b', name: { en: 'Electrical' } },
  { code: 'LC', slug: 'low-current', color: '#a78bfa', name: { en: 'Low current (ELV)' } },
  { code: 'BM', slug: 'bms-smart-building', color: '#22c55e', name: { en: 'BMS & smart building' } },
  { code: 'SP', slug: 'special-systems', color: '#ec4899', name: { en: 'Special systems' } },
  { code: 'ES', slug: 'engineering-services', color: '#1fa3b3', name: { en: 'Engineering services' } },
]

const s = (code: string, slug: string, en: string): SystemItem => ({
  code,
  slug,
  discipline: code.slice(0, 2) as DisciplineCode,
  name: { en },
})

export const systems: SystemItem[] = [
  s('HV-01', 'vrf-vrv-systems', 'VRF/VRV systems'),
  s('HV-02', 'chilled-water', 'Chilled water'),
  s('HV-03', 'air-handling-fresh-air', 'Air handling and fresh air'),
  s('HV-04', 'split-packaged-units', 'Split and packaged units'),
  s('HV-05', 'ventilation-exhaust', 'Ventilation and exhaust'),
  s('HV-06', 'smoke-control', 'Smoke control and stair pressurisation'),
  s('HV-07', 'car-park-ventilation', 'Car park ventilation'),
  s('HV-08', 'kitchen-exhaust', 'Kitchen exhaust'),

  s('PL-01', 'water-supply', 'Water supply'),
  s('PL-02', 'water-treatment', 'Water treatment'),
  s('PL-03', 'hot-water', 'Hot water and solar water heating'),
  s('PL-04', 'drainage', 'Drainage and soil'),
  s('PL-05', 'sewage-treatment', 'Sewage treatment'),
  s('PL-06', 'stormwater-rainwater', 'Stormwater and rainwater harvesting'),
  s('PL-07', 'irrigation', 'Irrigation'),
  s('PL-08', 'swimming-pool-mep', 'Swimming pool MEP'),
  s('PL-09', 'booster-pumps-tanks', 'Booster pumps and water tanks'),

  s('FF-01', 'sprinklers', 'Sprinklers'),
  s('FF-02', 'hydrants-hose-reels', 'Hydrants and hose reels'),
  s('FF-03', 'fire-pumps', 'Fire pumps'),
  s('FF-04', 'fm200-novec', 'FM-200 / Novec clean agent'),
  s('FF-05', 'kitchen-hood-suppression', 'Kitchen hood suppression'),
  s('FF-06', 'foam-extinguishers', 'Foam systems and extinguishers'),

  s('EL-01', 'mv-distribution', 'MV distribution and substations'),
  s('EL-02', 'lv-distribution', 'LV distribution'),
  s('EL-03', 'standby-power', 'Standby power'),
  s('EL-04', 'ups-critical-power', 'UPS and critical power'),
  s('EL-05', 'lighting-controls', 'Lighting and lighting controls'),
  s('EL-06', 'emergency-lighting', 'Emergency lighting'),
  s('EL-07', 'earthing-lightning', 'Earthing and lightning protection'),
  s('EL-08', 'solar-pv', 'Solar PV'),
  s('EL-09', 'ev-charging', 'EV charging'),

  s('LC-01', 'fire-alarm', 'Fire alarm'),
  s('LC-02', 'structured-cabling', 'Structured cabling'),
  s('LC-03', 'cctv', 'CCTV'),
  s('LC-04', 'access-control', 'Access control and intercom'),
  s('LC-05', 'public-address', 'Public address and voice evacuation'),
  s('LC-06', 'audio-visual-iptv', 'Audio-visual and IPTV'),

  s('BM-01', 'siemens-bms', 'Siemens BMS'),
  s('BM-02', 'knx-smart-building', 'KNX smart building'),
  s('BM-03', 'energy-metering', 'Energy metering'),

  s('SP-01', 'medical-gas', 'Medical gas'),
  s('SP-02', 'steam', 'Steam'),
  s('SP-03', 'lpg', 'LPG'),
  s('SP-04', 'lift-coordination', 'Lift coordination'),

  s('ES-01', 'mep-design', 'MEP design'),
  s('ES-02', 'bim-shop-drawings', 'BIM and shop drawings'),
  s('ES-03', 'boq-cost-estimation', 'BOQ and cost estimation'),
  s('ES-04', 'testing-commissioning', 'Testing and commissioning'),
]

export const disciplineByCode = Object.fromEntries(disciplines.map((d) => [d.code, d])) as Record<DisciplineCode, Discipline>

export const systemByCode = Object.fromEntries(systems.map((x) => [x.code, x])) as Record<string, SystemItem>

export function systemsOf(code: DisciplineCode) {
  return systems.filter((x) => x.discipline === code)
}
