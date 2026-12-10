import type { DisciplineCode } from '@/content/disciplines'
import type { LocalizedText } from '@/content/types'
import type { CaseStudySpec, Element, Vec3 } from '@/lib/caseStudies/types'

const L = (en: string): LocalizedText => ({ en })

/**
 * Residential tower case study: 28 floors over a three-floor podium and three basements.
 * An illustrative model of the systems KEM designs for this type of building.
 */
const F = 3.2
const FLOORS = 28
const PODIUM = 3
const BASEMENTS = 3
const TW = 18
const PW = 36
const PD = 28
const towerTop = (PODIUM + FLOORS) * F
const box = (d: DisciplineCode, p: Vec3, s: Vec3): Element => ({ d, shape: 'box', p, s })
const cyl = (d: DisciplineCode, p: Vec3, r: number, h: number): Element => ({ d, shape: 'cyl', p, s: [r, h, r] })
const ceiling = (level: number) => level * F + F - 0.45

function elements(): Element[] {
  const e: Element[] = []
  const basementY = (b: number) => -b * F + 0.8 // floor of basement b (1 = first below ground)

  // Electrical: MV substation and transformers (B1), two synchronised generators, rising busbar and floor boards
  e.push(box('EL', [-12, basementY(1) + 0.6, -9], [7, 2.2, 4]))
  for (const x of [-15, -11.5]) e.push(box('EL', [x, basementY(1) + 0.7, -3], [2.6, 2.4, 2.6]))
  for (const z of [6, 10]) e.push(box('EL', [-13, 1.4, z], [6, 2.6, 3]))
  e.push(box('EL', [4.2, towerTop / 2 - 2, 4.2], [0.6, towerTop + 4, 0.6]))
  for (let l = 0; l < PODIUM + FLOORS; l += 1) e.push(box('EL', [4.2, l * F + 1.2, 3.2], [0.9, 1.4, 0.4]))

  // Plumbing: two days of storage (B3), booster sets for three pressure zones, risers and break tanks
  for (const x of [6, 12]) e.push(box('PL', [x, basementY(3) + 1.2, -9], [5, 2.4, 6]))
  for (const [i, x] of [6, 8, 10].entries()) {
    e.push(cyl('PL', [x, basementY(3) + 0.6, -3], 0.55, 1.2))
    // zone risers: each zone serves a third of the tower
    const z0 = PODIUM + (i * FLOORS) / 3
    e.push(box('PL', [-4.2 + i * 0.5, ((z0 + FLOORS / 3) * F) / 2, 4.2], [0.28, (z0 + FLOORS / 3) * F + BASEMENTS * F, 0.28]))
  }
  for (const level of [PODIUM + 10, PODIUM + 19]) e.push(box('PL', [-6, level * F + 1, -5], [3, 2, 2.4]))
  for (let l = PODIUM; l < PODIUM + FLOORS; l += 2) e.push(box('PL', [-6.5, l * F + 0.35, 4.2], [4.6, 0.16, 0.16]))

  // HVAC: VRF condensing units on the roof, refrigerant riser, indoor units, car park jet fans and stair pressurisation
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) e.push(box('HV', [-6 + i * 4, towerTop + 1.1, -5 + j * 3.6], [2.6, 2, 1.6]))
  e.push(box('HV', [-4.2, towerTop / 2, -4.2], [0.5, towerTop, 0.5]))
  for (let l = PODIUM; l < PODIUM + FLOORS; l += 2) {
    const y = ceiling(l)
    for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6]] as const) e.push(box('HV', [x, y, z], [2.4, 0.45, 1.4]))
    e.push(box('HV', [0, y + 0.1, -6.8], [12, 0.12, 0.12]))
  }
  for (let b = 1; b <= BASEMENTS; b++) for (const x of [-10, 0, 10]) e.push(cyl('HV', [x, -b * F + F - 0.6, 8], 0.45, 1.4))
  for (const x of [-7, 7]) e.push(box('HV', [x, towerTop + 1, 6.5], [1.6, 1.6, 1.6]))
  e.push(box('HV', [0, PODIUM * F + 1, 12], [26, 0.5, 0.8]))

  // Fire fighting: fire pump set and tank (B3), wet risers, sprinkler mains on every second floor and in basements
  e.push(box('FF', [-10, basementY(3) + 1.2, -9], [6, 2.4, 5]))
  for (const x of [-12, -10, -8]) e.push(cyl('FF', [x, basementY(3) + 0.6, -3], 0.5, 1.2))
  for (const x of [-1.2, 1.2]) e.push(box('FF', [x, (towerTop - BASEMENTS * F) / 2, -4.6], [0.34, towerTop + BASEMENTS * F, 0.34]))
  for (let l = PODIUM; l < PODIUM + FLOORS; l += 2) {
    const y = ceiling(l) - 0.35
    for (const z of [-3, 3]) e.push(box('FF', [0, y, z], [15, 0.12, 0.12]))
  }
  for (let b = 1; b <= BASEMENTS; b++) for (const z of [-8, 0, 8]) e.push(box('FF', [0, -b * F + F - 0.5, z], [32, 0.14, 0.14]))

  // Low current: ELV room, data and fire alarm risers, CCTV cameras around the podium
  e.push(box('LC', [12, 1.3, 8], [4, 2.6, 3]))
  e.push(box('LC', [-1.2, towerTop / 2, 4.6], [0.3, towerTop, 0.3]))
  for (const [x, z] of [[-17, -13], [17, -13], [-17, 13], [17, 13], [0, 14]] as const) e.push(cyl('LC', [x, PODIUM * F - 0.4, z], 0.3, 0.5))

  // BMS and smart home: head end in the podium and a KNX controller in every apartment
  e.push(box('BM', [12, 1.3, 2], [3, 2.6, 2.4]))
  for (let l = PODIUM; l < PODIUM + FLOORS; l += 1) for (const [x, z] of [[-7.6, 0], [7.6, 0], [0, 7.6], [0, -7.6]] as const) e.push(box('BM', [x, l * F + 1.4, z], [0.4, 0.4, 0.4]))
  return e
}

export const towerCaseStudy: CaseStudySpec = {
  id: 'tower',
  floorHeight: F,
  levels: [
    ...Array.from({ length: BASEMENTS }, (_, i) => ({ y: -(i + 1) * F, w: PW + 4, d: PD + 4 })),
    ...Array.from({ length: PODIUM }, (_, i) => ({ y: i * F, w: PW, d: PD })),
    ...Array.from({ length: FLOORS + 1 }, (_, i) => ({ y: (PODIUM + i) * F, w: TW, d: TW })),
  ],
  masses: [
    { kind: 'basement', p: [0, (-BASEMENTS * F) / 2, 0], s: [PW + 4, BASEMENTS * F, PD + 4] },
    { kind: 'shell', p: [0, (PODIUM * F) / 2, 0], s: [PW, PODIUM * F, PD] },
    { kind: 'shell', p: [0, PODIUM * F + (FLOORS * F) / 2, 0], s: [TW, FLOORS * F, TW] },
    { kind: 'roof', p: [0, towerTop + 0.15, 0], s: [TW, 0.3, TW] },
  ],
  elements: elements(),
  top: towerTop + 3,
  bottom: -BASEMENTS * F,
  stops: [
    {
      id: 'overview',
      d: null,
      title: L('A tower that runs on its own'),
      text: L('28 residential floors over a three-floor podium and three basements. Mains water and grid power are intermittent, so the building stores, pumps and generates what it needs. Use the steps to follow each system, or drag to look around.'),
      facts: [
        { label: L('Floors'), value: '28 + 3' },
        { label: L('Apartments'), value: '160' },
        { label: L('Basements'), value: '3' },
      ],
      camera: [125, 80, 150],
      target: [0, 44, 0],
    },
    {
      id: 'power',
      d: 'EL',
      title: L('Power: substation and standby generators'),
      text: L('The MV substation and transformers sit in the first basement. Two synchronised generators cover 100% of essential loads, including lifts, pumps and life-safety systems. A rising busbar feeds a distribution board on every floor.'),
      facts: [
        { label: L('Standby power'), value: '2 × 1,250 kVA' },
        { label: L('Essential load cover'), value: '100%' },
      ],
      camera: [-48, 12, 40],
      target: [-12, -1, 0],
      marker: [-12, 1.5, -6],
    },
    {
      id: 'water',
      d: 'PL',
      title: L('Water: two days of storage, three pressure zones'),
      text: L('Storage tanks in the lowest basement hold two days of demand. Booster sets feed three pressure zones, each serving about a third of the tower, with break tanks at the zone limits so no fixture sees excessive pressure.'),
      facts: [
        { label: L('Storage'), value: '2 days' },
        { label: L('Pressure zones'), value: '3' },
      ],
      camera: [46, 4, 48],
      target: [8, -6, -4],
      marker: [9, -5, -9],
    },
    {
      id: 'cooling',
      d: 'HV',
      title: L('Cooling: VRF with outdoor units on the roof'),
      text: L('Each apartment has VRF indoor units on a refrigerant riser from condensing units on the roof. Jet fans ventilate and clear smoke from the car park, and stair pressurisation fans keep escape routes clear in a fire.'),
      facts: [
        { label: L('System'), value: 'VRF heat pump' },
        { label: L('Car park'), value: 'Jet fan ventilation' },
      ],
      camera: [40, towerTop + 30, 40],
      target: [0, towerTop - 2, 0],
      marker: [0, towerTop + 3, -2],
    },
    {
      id: 'fire',
      d: 'FF',
      title: L('Fire: pumps, wet risers and sprinklers'),
      text: L('A dedicated fire water tank and pump set in the lowest basement feed two wet risers and sprinkler mains on every floor, designed to NFPA 13 and NFPA 14. The fire alarm and pressurisation systems are interlocked with the pumps.'),
      facts: [
        { label: L('Standards'), value: 'NFPA 13 / 14 / 20' },
        { label: L('Risers'), value: '2 wet risers' },
      ],
      camera: [-44, 6, -44],
      target: [-8, -4, -6],
      marker: [-10, -5, -9],
    },
    {
      id: 'smart',
      d: 'BM',
      title: L('Smart home and building management'),
      text: L('Every apartment has a KNX controller for lighting, climate and shading. The BMS head end in the podium monitors pumps, generators, fans and alarms, and the ELV backbone carries data, CCTV and access control.'),
      facts: [
        { label: L('Apartment controls'), value: 'KNX' },
        { label: L('Monitoring'), value: 'BMS head end' },
      ],
      camera: [52, 40, 30],
      target: [0, 30, 0],
      marker: [7.6, 30, 0],
    },
  ],
}
