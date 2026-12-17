/**
 * Homepage scroll timeline.
 * Global scroll progress (0 to 1) is split into chapters. Scene components read
 * named phases (each 0 to 1) so the story can be re-timed in one place.
 */

import { disciplines } from '@/content/disciplines'

export type ChapterId = 'dusk' | 'night' | 'build' | 'facade' | 'xray' | 'clash' | 'final'

export type Chapter = { id: ChapterId; start: number; end: number }

export const chapters: Chapter[] = [
  { id: 'dusk', start: 0, end: 0.1 },
  { id: 'night', start: 0.1, end: 0.21 },
  { id: 'build', start: 0.21, end: 0.47 },
  { id: 'facade', start: 0.47, end: 0.58 },
  { id: 'xray', start: 0.58, end: 0.8 },
  { id: 'clash', start: 0.8, end: 0.91 },
  { id: 'final', start: 0.91, end: 1 },
]

/** Floor (0-based) where the clash is detected and resolved. */
export const CLASH_FLOOR = 10

/**
 * How far (0 to 1) the discipline at `index` is revealed, for an overall reveal phase.
 * Each discipline draws itself in the first third of its slot, then holds while the camera looks closely at it.
 */
export function disciplineReveal(index: number, reveal: number) {
  const slot = 1 / disciplines.length
  return Math.min(1, Math.max(0, (reveal - index * slot) / (slot * 0.3)))
}

/** The discipline being introduced (index), or -1 before the first and once all are shown together. */
export function activeDiscipline(reveal: number) {
  if (reveal <= 0 || reveal >= 1) return -1
  return Math.min(disciplines.length - 1, Math.floor(reveal * disciplines.length))
}

/** Scroll height of the whole sequence, in viewport heights. */
export const SCROLL_LENGTH_VH = 1500

/**
 * Scroll position to story position. The story timings below were set on an even scroll;
 * this gives the systems X-ray the most room (more than the construction) so each system
 * can be read at an easy pace.
 */
const KNOTS: [number, number][] = [
  [0, 0],
  [0.36, 0.58],
  [0.87, 0.8],
  [1, 1],
]

function piecewise(v: number, from: 0 | 1) {
  const to = from === 0 ? 1 : 0
  for (let i = 0; i < KNOTS.length - 1; i++) {
    const a = KNOTS[i]
    const b = KNOTS[i + 1]
    if (v <= b[from]) return a[to] + ((v - a[from]) / (b[from] - a[from])) * (b[to] - a[to])
  }
  return 1
}

export const storyFromScroll = (s: number) => piecewise(clamp01(s), 0)
export const scrollFromStory = (p: number) => piecewise(clamp01(p), 1)

export function clamp01(v: number) {
  return Math.min(1, Math.max(0, v))
}

export function range(p: number, start: number, end: number) {
  return clamp01((p - start) / (end - start))
}

export function smooth(t: number) {
  return t * t * (3 - 2 * t)
}

export function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export type Phases = {
  /** 0 = dusk, 1 = full night (the page opens just after sunset, at 0.34) */
  night: number
  /** construction progress, 0 = empty plot, 1 = structure topped out */
  build: number
  /** glass façade closing, bottom to top */
  facade: number
  /** X-ray view of the building services */
  xray: number
  /** disciplines lighting up one after another, 0 to 1 across all 8 */
  reveal: number
  /** BIM clash detection: 0-0.45 detected, 0.45-0.7 re-routed, 0.7-1 resolved */
  clash: number
  /** finished tower lighting */
  lit: number
}

export function getPhases(p: number): Phases {
  const xrayIn = smooth(range(p, 0.585, 0.615))
  const xrayOut = smooth(range(p, 0.91, 0.945))
  return {
    night: 0.34 + 0.66 * smooth(range(p, 0.04, 0.19)),
    build: range(p, 0.22, 0.455),
    facade: smooth(range(p, 0.48, 0.565)),
    xray: xrayIn * (1 - xrayOut),
    reveal: range(p, 0.6, 0.77),
    clash: range(p, 0.81, 0.9),
    lit: smooth(range(p, 0.93, 0.98)),
  }
}

export function activeChapter(p: number): ChapterId {
  for (const c of chapters) if (p < c.end) return c.id
  return chapters[chapters.length - 1].id
}

type Vec3 = [number, number, number]
export type CameraKey = { p: number; pos: Vec3; target: Vec3 }

/** Camera path: position and look-at target at points along the scroll. */
export const cameraKeys: CameraKey[] = [
  // opens on the city at sunset, the first windows already lit
  { p: 0, pos: [122, 53, 164], target: [7, 9.5, 2.4] },
  { p: 0.08, pos: [104, 44, 150], target: [10, 8, 8] },
  // night: drop straight down into a street (never through the blocks), look along it, then rise out of it
  { p: 0.115, pos: [62, 24, 150], target: [58, 5, 40] },
  { p: 0.14, pos: [61.5, 4.5, 124], target: [58, 5, 20] },
  { p: 0.16, pos: [61.5, 4.5, 116], target: [57, 5.5, 20] },
  { p: 0.19, pos: [61.5, 32, 112], target: [20, 12, 20] },
  // construction: over the rooftops toward the plot
  { p: 0.22, pos: [58, 44, 86], target: [0, 10, 0] },
  { p: 0.28, pos: [42, 32, 62], target: [0, 16, 0] },
  { p: 0.37, pos: [6, 40, 84], target: [2, 30, 0] },
  { p: 0.45, pos: [-50, 62, 62], target: [0, 44, 0] },
  { p: 0.51, pos: [-30, 26, 58], target: [0, 30, 0] },
  { p: 0.57, pos: [34, 52, 60], target: [0, 46, 0] },
  // X-ray: one wide look at the see-through building, then the camera moves in close
  // to the equipment of each system while it is introduced (see the reveal slots in getPhases)
  { p: 0.595, pos: [-70, 50, 88], target: [0, 40, 0] },
  // 1 HVAC: duct rings on the upper floors, then the chillers on the roof
  { p: 0.609, pos: [-32, 50, 38], target: [0, 45, 0] },
  { p: 0.619, pos: [-24, 88, 26], target: [-1, 77, -2] },
  // 2 plumbing: roof tanks and pumps, then the risers and branch pipes
  { p: 0.629, pos: [26, 86, 28], target: [3, 76, 3] },
  { p: 0.641, pos: [-30, 40, 28], target: [-4, 35, 2] },
  // 3 firefighting: sprinkler mains under the ceilings, then the fire pump set at the base
  { p: 0.651, pos: [24, 30, 26], target: [0, 33, 0] },
  { p: 0.662, pos: [-25, 8, 3], target: [-10, 1.5, -7] },
  // 4 electrical: generators and transformer at street level, then the cable trays
  { p: 0.672, pos: [-34, 16, 24], target: [-9, 2, 6] },
  { p: 0.683, pos: [22, 50, -30], target: [0, 45, -5] },
  // 5 low current: CCTV and data on a corner of the upper floors
  { p: 0.694, pos: [30, 66, 30], target: [7, 61, 7] },
  { p: 0.704, pos: [30, 50, 32], target: [6, 46, 5] },
  // 6 BMS: the controllers climbing the backbone, floor by floor
  { p: 0.714, pos: [20, 28, 26], target: [2.7, 27, 3.2] },
  { p: 0.726, pos: [18, 52, 24], target: [2.7, 49, 3.2] },
  // 7 special systems: the lift shafts and cars in the core
  { p: 0.736, pos: [-22, 34, 22], target: [0, 33, 0] },
  { p: 0.747, pos: [-20, 60, 20], target: [0, 57, 0] },
  // 8 the whole BIM model, all systems together
  { p: 0.759, pos: [-46, 42, 54], target: [0, 37, 0] },
  { p: 0.772, pos: [-52, 46, 62], target: [0, 38, 0] },
  { p: 0.8, pos: [30, 42, 40], target: [0, 36, 2] },
  { p: 0.84, pos: [12, 42, 26], target: [0.5, 36.4, 4] },
  { p: 0.9, pos: [-9, 40, 24], target: [0.5, 36.4, 4] },
  { p: 0.95, pos: [90, 46, 130], target: [0, 38, 0] },
  { p: 1, pos: [150, 70, 195], target: [0, 38, 0] },
]

/**
 * How much further back the camera sits on a portrait (phone) screen, so the building fits the narrow view.
 * Close to the ground it stays where it is: pulling back there would push it into trees and buildings.
 */
export function portraitPull(height: number) {
  return 1 + 0.45 * smooth(range(height, 6, 26))
}

export function sampleCamera(p: number): { pos: Vec3; target: Vec3 } {
  const keys = cameraKeys
  if (p <= keys[0].p) return keys[0]
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]
    const b = keys[i + 1]
    if (p <= b.p) {
      const t = easeInOut((p - a.p) / (b.p - a.p))
      const mix = (u: Vec3, v: Vec3): Vec3 => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t]
      return { pos: mix(a.pos, b.pos), target: mix(a.target, b.target) }
    }
  }
  return keys[keys.length - 1]
}
