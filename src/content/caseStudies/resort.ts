import type { DisciplineCode } from '@/content/disciplines'
import type { LocalizedText } from '@/content/types'
import type { CaseStudySpec, Element, Mass, Vec3 } from '@/lib/caseStudies/types'

const L = (en: string): LocalizedText => ({ en })

/**
 * Beach resort case study: a main hotel, beach villas and the site infrastructure that serves them.
 * An illustrative model of the systems KEM designs for remote coastal sites.
 */
const F = 3.6
const FLOORS = 5
const HOTEL: Vec3 = [0, 0, -22]
const HW = 56
const HD = 18
const hotelTop = FLOORS * F
const villas = Array.from({ length: 10 }, (_, i) => [-63 + i * 14, 30] as [number, number])
const ENERGY: [number, number] = [-62, -36]
const STP: [number, number] = [60, -38]
const box = (d: DisciplineCode, p: Vec3, s: Vec3): Element => ({ d, shape: 'box', p, s })
const cyl = (d: DisciplineCode, p: Vec3, r: number, h: number): Element => ({ d, shape: 'cyl', p, s: [r, h, r] })
/** A buried pipe run between two points on the ground plane. */
const run = (d: DisciplineCode, [x1, z1]: [number, number], [x2, z2]: [number, number], y = 0.25, t = 0.5): Element =>
  box(d, [(x1 + x2) / 2, y, (z1 + z2) / 2], [Math.max(Math.abs(x2 - x1), t), t, Math.max(Math.abs(z2 - z1), t)])

function elements(): Element[] {
  const e: Element[] = []
  const [ex, ez] = ENERGY

  // HVAC: central chilled water plant, cooling towers, chilled water network to the hotel and every villa, AHUs on the hotel roof
  for (const dx of [-6, 0, 6]) e.push(box('HV', [ex + dx, 1.5, ez], [4.5, 3, 7]))
  for (const dx of [-6, 0, 6]) e.push(cyl('HV', [ex + dx, 4.5, ez - 10], 2, 3))
  e.push(run('HV', [ex + 9, ez], [-HW / 2, ez]), run('HV', [-HW / 2, ez], [-HW / 2, HOTEL[2]]))
  e.push(run('HV', [ex, ez + 4], [ex, 22]), run('HV', [ex, 22], [villas[villas.length - 1][0], 22]))
  villas.forEach(([x]) => e.push(run('HV', [x, 22], [x, 26], 0.25, 0.4)))
  for (const x of [-18, 0, 18]) e.push(box('HV', [x, hotelTop + 1.3, HOTEL[2]], [7, 2.4, 4]))
  for (let l = 0; l < FLOORS; l++) e.push(box('HV', [0, l * F + F - 0.5, HOTEL[2] + 4], [HW - 4, 0.4, 0.7]))

  // Plumbing: solar hot water field, desalination and storage, water network
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) e.push(box('PL', [14 + i * 6, 1.2, -50 + j * 5], [5, 0.25, 3]))
  e.push(box('PL', [ex + 14, 2, ez - 6], [6, 4, 5]))
  for (const dz of [-3, 3]) e.push(cyl('PL', [ex + 22, 3, ez + dz], 2.2, 6))
  e.push(run('PL', [ex + 22, ez + 6], [ex + 22, 18]), run('PL', [ex + 22, 18], [60, 18]))
  e.push(run('PL', [30, -45], [30, HOTEL[2] - HD / 2]))
  for (let l = 0; l < FLOORS; l++) e.push(box('PL', [0, l * F + 0.4, HOTEL[2] - 4], [HW - 6, 0.16, 0.16]))

  // Sewage treatment with irrigation reuse
  const [sx, sz] = STP
  for (const dx of [-6, 0, 6]) e.push(cyl('PL', [sx + dx, 1.8, sz], 2.4, 3.6))
  e.push(box('PL', [sx, 1.5, sz + 8], [14, 3, 4]))
  e.push(run('PL', [sx - 4, sz + 10], [sx - 4, 10]), run('PL', [sx - 4, 10], [-60, 10], 0.2, 0.3))
  for (let i = 0; i < 9; i++) e.push(cyl('PL', [-56 + i * 13, 0.5, 10], 0.25, 1))

  // Electrical: substation, generators, ring main to the villas
  e.push(box('EL', [ex - 2, 1.4, ez + 12], [8, 2.8, 4]))
  for (const dx of [8, 13]) e.push(box('EL', [ex + dx, 1.5, ez + 12], [4, 3, 3]))
  e.push(run('EL', [ex - 2, ez + 14], [ex - 2, 26], 0.15, 0.35), run('EL', [ex - 2, 26], [villas[villas.length - 1][0], 26], 0.15, 0.35))
  villas.forEach(([x, z]) => e.push(box('EL', [x + 3.6, 1, z - 3.6], [0.8, 1.6, 0.6])))
  e.push(run('EL', [ex - 2, ez + 14], [-HW / 2 + 2, HOTEL[2] + HD / 2], 0.15, 0.35))

  // Fire fighting: hydrant ring around the hotel, fire pumps, sprinklers in the hotel
  const ring: [number, number][] = [[-HW / 2 - 6, HOTEL[2] - HD / 2 - 6], [HW / 2 + 6, HOTEL[2] - HD / 2 - 6], [HW / 2 + 6, HOTEL[2] + HD / 2 + 6], [-HW / 2 - 6, HOTEL[2] + HD / 2 + 6]]
  ring.forEach((a, i) => e.push(run('FF', a, ring[(i + 1) % 4], 0.3, 0.4)))
  ring.forEach(([x, z]) => e.push(cyl('FF', [x, 0.8, z], 0.4, 1.6)))
  for (const x of [-12, 12]) e.push(cyl('FF', [x, 0.8, HOTEL[2] - HD / 2 - 6], 0.4, 1.6))
  for (const dx of [-2, 0, 2]) e.push(cyl('FF', [ex + 16 + dx, 0.7, ez + 12], 0.5, 1.4))
  for (let l = 0; l < FLOORS; l++) e.push(box('FF', [0, l * F + F - 0.9, HOTEL[2]], [HW - 4, 0.12, 0.12]))

  // Low current: CCTV poles along the beach and the site, data backbone
  for (let i = 0; i < 6; i++) e.push(cyl('LC', [-65 + i * 26, 3, 40], 0.18, 6))
  e.push(run('LC', [-HW / 2, HOTEL[2]], [-HW / 2 - 10, 20], 0.1, 0.25))

  // BMS: head end in the hotel, controllers in every villa and at the plants
  e.push(box('BM', [HW / 2 - 4, 1.3, HOTEL[2]], [3, 2.6, 2.4]))
  villas.forEach(([x, z]) => e.push(box('BM', [x - 3.4, 2.2, z + 3.4], [0.5, 0.5, 0.5])))
  for (const [x, z] of [ENERGY, STP]) e.push(box('BM', [x + 4, 3.6, z + 4], [0.8, 0.8, 0.8]))
  return e
}

const masses: Mass[] = [
  { kind: 'shell', p: [HOTEL[0], hotelTop / 2, HOTEL[2]], s: [HW, hotelTop, HD] },
  { kind: 'roof', p: [HOTEL[0], hotelTop + 0.15, HOTEL[2]], s: [HW, 0.3, HD] },
  ...villas.map(([x, z]): Mass => ({ kind: 'shell', p: [x, 2, z], s: [8, 4, 8] })),
  { kind: 'existing', p: [ENERGY[0], 3, ENERGY[1]], s: [20, 6, 12] },
  { kind: 'existing', p: [STP[0], 0.1, STP[1] + 4], s: [22, 0.2, 18] },
]

export const resortCaseStudy: CaseStudySpec = {
  id: 'resort',
  floorHeight: F,
  levels: [
    ...Array.from({ length: FLOORS + 1 }, (_, i) => ({ y: i * F, w: HW, d: HD, x: HOTEL[0], z: HOTEL[2] })),
    ...villas.map(([x, z]) => ({ y: 0, w: 8, d: 8, x, z })),
  ],
  masses,
  elements: elements(),
  top: hotelTop + 4,
  bottom: 0,
  extent: 130,
  stops: [
    {
      id: 'overview',
      d: null,
      title: L('A resort that makes its own utilities'),
      text: L('A 220-key resort on a remote coast: a main hotel, beach villas and a site that produces its own cooling, hot water and irrigation water. Follow the networks from the plants to every room.'),
      facts: [
        { label: L('Keys'), value: '220' },
        { label: L('Beach villas'), value: '10 shown' },
      ],
      camera: [120, 95, 140],
      target: [0, 0, 0],
    },
    {
      id: 'cooling',
      d: 'HV',
      title: L('Central chilled water plant'),
      text: L('One energy centre with chillers and cooling towers serves the hotel and every villa through a buried chilled water network. Central plant runs more efficiently than hundreds of split units and keeps noise away from guests.'),
      facts: [
        { label: L('Plant'), value: '2,400 TR' },
        { label: L('Network'), value: 'Buried CHW loop' },
      ],
      camera: [-20, 40, 10],
      target: [-55, 2, -30],
      marker: [ENERGY[0], 7, ENERGY[1]],
    },
    {
      id: 'solar',
      d: 'PL',
      title: L('Solar hot water and water supply'),
      text: L('A solar thermal field heats most of the hot water for rooms, kitchens and laundry. Treated water is stored on site and pumped around a ring to the hotel and villas.'),
      facts: [{ label: L('Hot water'), value: 'Solar thermal + backup' }],
      camera: [60, 30, -10],
      target: [28, 0, -44],
      marker: [29, 2.5, -45],
    },
    {
      id: 'reuse',
      d: 'PL',
      title: L('Sewage treatment and irrigation reuse'),
      text: L('All wastewater is treated on site. The treated effluent is reused to irrigate the landscape, so the gardens use no drinking water.'),
      facts: [{ label: L('Water reuse'), value: '100% of STP effluent' }],
      camera: [92, 30, 0],
      target: [56, 0, -30],
      marker: [STP[0], 5, STP[1]],
    },
    {
      id: 'power',
      d: 'EL',
      title: L('Power for a remote site'),
      text: L('A substation and standby generators at the energy centre feed a ring main around the site, so a single cable fault never leaves villas without power.'),
      camera: [-30, 24, 50],
      target: [-50, 0, 0],
      marker: [ENERGY[0] + 8, 4, ENERGY[1] + 12],
    },
    {
      id: 'controls',
      d: 'BM',
      title: L('One system watching the whole site'),
      text: L('Controllers in every villa and plant room report to the BMS in the hotel, so the engineering team sees chillers, pumps, tanks and room status on one screen. CCTV covers the beach and the site.'),
      camera: [10, 34, 80],
      target: [0, 0, 24],
      marker: [villas[4][0] - 3.4, 4, villas[4][1] + 3.4],
    },
  ],
}
