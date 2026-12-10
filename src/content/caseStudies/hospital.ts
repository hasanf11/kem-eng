import type { DisciplineCode } from '@/content/disciplines'
import type { LocalizedText } from '@/content/types'
import type { CaseStudySpec, Element, Vec3 } from '@/lib/caseStudies/types'

const L = (en: string): LocalizedText => ({ en })

/**
 * Hospital extension case study: six floors and a basement beside a hospital that stays open.
 * An illustrative model of the systems KEM designs for healthcare buildings.
 */
const F = 4.2
const FLOORS = 6
const W = 44
const D = 28
const top = FLOORS * F
const THEATRE_LEVEL = 2
const ICU_LEVEL = 3
const box = (d: DisciplineCode, p: Vec3, s: Vec3): Element => ({ d, shape: 'box', p, s })
const cyl = (d: DisciplineCode, p: Vec3, r: number, h: number): Element => ({ d, shape: 'cyl', p, s: [r, h, r] })
const ceiling = (level: number) => level * F + F - 0.5
const theatres = [-15, -5, 5, 15].flatMap((x) => [[x, -7], ...(x === -15 || x === 15 ? [[x, 7]] : [])]) as [number, number][]

function elements(): Element[] {
  const e: Element[] = []

  // HVAC: one AHU with HEPA filtration per theatre on the roof, ducts down to each theatre, chillers and isolation exhaust
  theatres.forEach(([x, z]) => {
    e.push(box('HV', [x, top + 1.4, z], [6, 2.6, 3]))
    e.push(box('HV', [x + 2.2, (top + ceiling(THEATRE_LEVEL)) / 2, z], [0.9, top - ceiling(THEATRE_LEVEL), 0.9]))
    e.push(box('HV', [x, ceiling(THEATRE_LEVEL), z], [5, 0.5, 0.9]))
    e.push(box('HV', [x, ceiling(THEATRE_LEVEL) - 0.4, z], [2.6, 0.2, 2.6]))
  })
  for (const x of [-4, 4]) e.push(box('HV', [x, top + 1.6, 9], [6, 3, 4]))
  for (let l = 0; l < FLOORS; l++) if (l !== THEATRE_LEVEL) for (const z of [-4, 4]) e.push(box('HV', [0, ceiling(l), z], [38, 0.45, 0.7]))
  for (const x of [-18, 18]) e.push(cyl('HV', [x, top + 1, -11], 0.8, 1.6))

  // Medical gases (special systems): oxygen tank and manifold room, risers and bed-head outlets in ICU and theatres
  e.push(cyl('SP', [W / 2 + 8, 4.5, -8], 1.8, 9))
  e.push(box('SP', [W / 2 + 6, 1.3, 4], [5, 2.6, 4]))
  e.push(box('SP', [W / 2 + 3.5, 0.6, -2], [7, 0.3, 0.3]))
  for (const x of [-20, 20]) e.push(box('SP', [x, top / 2, 12.5], [0.35, top, 0.35]))
  for (let i = 0; i < 12; i++) e.push(box('SP', [-19.5 + i * 3.6, ICU_LEVEL * F + 1.6, 12.2], [0.5, 0.5, 0.3]))
  theatres.forEach(([x, z]) => e.push(cyl('SP', [x, ceiling(THEATRE_LEVEL) - 1, z], 0.5, 0.8)))

  // Electrical: generators, IPS panels for each theatre and ICU, UPS room
  for (const x of [-16, -10]) e.push(box('EL', [x, -F + 1.5, 9], [5, 2.8, 3]))
  e.push(box('EL', [-2, -F + 1.3, 9], [6, 2.4, 3.6]))
  theatres.forEach(([x, z]) => e.push(box('EL', [x - 2.6, THEATRE_LEVEL * F + 1.2, z + 1.3], [0.6, 1.6, 0.5])))
  for (const x of [-12, 0, 12]) e.push(box('EL', [x, ICU_LEVEL * F + 1.2, -12], [0.8, 1.6, 0.5]))
  e.push(box('EL', [-21, top / 2 - F / 2, -12], [0.6, top + F, 0.6]))

  // Plumbing: water tanks, treatment and hot water calorifiers in the basement, risers
  for (const x of [8, 14]) e.push(box('PL', [x, -F + 1.5, 9], [5, 3, 4]))
  e.push(box('PL', [19, -F + 1.2, 9], [3, 2.4, 3]))
  for (const x of [8, 11, 14]) e.push(cyl('PL', [x, -F + 1.2, 3], 0.7, 2.4))
  for (const x of [-8, 8]) e.push(box('PL', [x, (top - F) / 2, -12.6], [0.3, top + F, 0.3]))

  // Fire fighting: pumps, sprinkler mains on every floor
  for (const x of [-18, -16, -14]) e.push(cyl('FF', [x, -F + 0.7, -8], 0.55, 1.4))
  for (let l = -1; l < FLOORS; l++) e.push(box('FF', [0, ceiling(l) - 0.4, 0], [40, 0.14, 0.14]))
  e.push(box('FF', [-21, (top - F) / 2, 12], [0.35, top + F, 0.35]))

  // Low current: nurse call and fire alarm on the ICU floor
  for (let i = 0; i < 12; i++) e.push(cyl('LC', [-19.5 + i * 3.6, ICU_LEVEL * F + 2.6, 12.2], 0.22, 0.3))
  e.push(box('LC', [20, ICU_LEVEL * F + 1.2, -2], [2.4, 2.4, 1.6]))

  // BMS: pressure sensors in every theatre and the head end
  theatres.forEach(([x, z]) => e.push(box('BM', [x + 2.6, THEATRE_LEVEL * F + 2, z - 1.2], [0.35, 0.35, 0.35])))
  e.push(box('BM', [16, 1.3, -10], [3, 2.6, 2.4]))

  // Engineering services: tie-in points to the existing hospital, built in phases
  for (const [y, z] of [[1.5, -6], [1.5, 6], [ICU_LEVEL * F + 1.5, 0], [-F + 1.5, 0]] as const) e.push(box('ES', [-W / 2 - 1.5, y, z], [3, 1.2, 1.2]))
  return e
}

export const hospitalCaseStudy: CaseStudySpec = {
  id: 'hospital',
  floorHeight: F,
  levels: [
    { y: -F, w: W, d: D },
    ...Array.from({ length: FLOORS + 1 }, (_, i) => ({ y: i * F, w: W, d: D })),
  ],
  masses: [
    { kind: 'basement', p: [0, -F / 2, 0], s: [W, F, D] },
    { kind: 'shell', p: [0, top / 2, 0], s: [W, top, D] },
    { kind: 'roof', p: [0, top + 0.15, 0], s: [W, 0.3, D] },
    { kind: 'existing', p: [-W / 2 - 3 - 15, 15, 0], s: [30, 30, 34] },
  ],
  elements: elements(),
  top: top + 4,
  bottom: -F,
  extent: 90,
  stops: [
    {
      id: 'overview',
      d: null,
      title: L('An extension built while the hospital stayed open'),
      text: L('Six floors of operating theatres, ICU and imaging beside a hospital that never stopped working. Every connection to the existing building was phased so no ward lost power, water, air or medical gas.'),
      facts: [
        { label: L('Floors'), value: '6 + 1' },
        { label: L('Operating theatres'), value: '6' },
        { label: L('ICU beds'), value: '24' },
      ],
      camera: [70, 48, 78],
      target: [-6, 10, 0],
    },
    {
      id: 'theatres',
      d: 'HV',
      title: L('Theatres: dedicated air with HEPA filtration'),
      text: L('Each operating theatre has its own air handling unit on the roof with HEPA filtration and a laminar flow ceiling over the table. Rooms are held at a pressure cascade so air always flows from the cleanest space outwards.'),
      facts: [
        { label: L('Fresh air'), value: '100%' },
        { label: L('Filtration'), value: 'HEPA H14' },
      ],
      camera: [36, 34, -44],
      target: [0, 12, -6],
      marker: [5, top + 3, -7],
    },
    {
      id: 'gases',
      d: 'SP',
      title: L('Medical gases from tank to bed head'),
      text: L('Oxygen is stored in a vacuum-insulated tank outside, with a manifold room for backup cylinders. Risers carry oxygen, medical air and vacuum to bed-head units in the ICU and pendants in every theatre, with area alarms on each floor.'),
      facts: [
        { label: L('Standard'), value: 'HTM 02-01' },
        { label: L('Gases'), value: 'O₂ · air · vacuum' },
      ],
      camera: [58, 22, 30],
      target: [18, 8, 2],
      marker: [W / 2 + 8, 10, -8],
    },
    {
      id: 'power',
      d: 'EL',
      title: L('Power that never drops'),
      text: L('Generators pick up the whole extension on a mains failure. Theatres and ICU beds are also on isolated power supplies and UPS, so critical equipment rides through the seconds before the generators take over.'),
      facts: [
        { label: L('Theatres and ICU'), value: 'IPS + UPS' },
        { label: L('Standby'), value: '100% generators' },
      ],
      camera: [-30, 8, 46],
      target: [-8, -1, 6],
      marker: [-13, 0.5, 9],
    },
    {
      id: 'water',
      d: 'PL',
      title: L('Water, treatment and hot water'),
      text: L('Basement tanks, water treatment and calorifiers keep hot water hot enough to control legionella at every outlet, with risers sized for future departments.'),
      camera: [40, 4, 36],
      target: [11, -2, 6],
      marker: [11, -0.5, 9],
    },
    {
      id: 'tieins',
      d: 'ES',
      title: L('Phased tie-ins to the live hospital'),
      text: L('New services join the existing hospital at a handful of planned points. Each tie-in was scheduled at night or over a weekend, with temporary supplies in place, so wards and theatres in the old building kept running.'),
      facts: [{ label: L('Shutdowns'), value: 'None unplanned' }],
      camera: [-58, 24, 40],
      target: [-22, 6, 0],
      marker: [-W / 2 - 1.5, ICU_LEVEL * F + 3, 0],
    },
  ],
}
