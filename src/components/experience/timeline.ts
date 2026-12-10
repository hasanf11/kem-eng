/**
 * Homepage scroll timeline.
 * Global scroll progress (0 to 1) is split into chapters. Scene components read
 * named phases (each 0 to 1) so the story can be re-timed in one place.
 */

export type ChapterId = 'dusk' | 'night' | 'build' | 'facade' | 'lit'

export type Chapter = { id: ChapterId; start: number; end: number }

export const chapters: Chapter[] = [
  { id: 'dusk', start: 0, end: 0.14 },
  { id: 'night', start: 0.14, end: 0.3 },
  { id: 'build', start: 0.3, end: 0.68 },
  { id: 'facade', start: 0.68, end: 0.86 },
  { id: 'lit', start: 0.86, end: 1 },
]

/** Scroll height of the whole sequence, in viewport heights. */
export const SCROLL_LENGTH_VH = 900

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
  /** 0 = dusk, 1 = full night */
  night: number
  /** construction progress, 0 = empty plot, 1 = structure topped out */
  build: number
  /** glass façade closing, bottom to top */
  facade: number
  /** finished tower lighting */
  lit: number
}

export function getPhases(p: number): Phases {
  return {
    night: smooth(range(p, 0.06, 0.28)),
    build: range(p, 0.31, 0.66),
    facade: smooth(range(p, 0.69, 0.84)),
    lit: smooth(range(p, 0.86, 0.96)),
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
  { p: 0, pos: [210, 120, 250], target: [0, 14, 0] },
  { p: 0.12, pos: [130, 60, 170], target: [0, 10, 0] },
  { p: 0.2, pos: [62, 3.5, 118], target: [58, 5, 20] },
  { p: 0.27, pos: [24, 5, 92], target: [0, 12, 0] },
  { p: 0.38, pos: [46, 26, 70], target: [0, 16, 0] },
  { p: 0.5, pos: [6, 40, 84], target: [2, 30, 0] },
  { p: 0.62, pos: [-50, 62, 62], target: [0, 44, 0] },
  { p: 0.72, pos: [-30, 26, 58], target: [0, 30, 0] },
  { p: 0.84, pos: [34, 52, 60], target: [0, 46, 0] },
  { p: 0.94, pos: [120, 60, 160], target: [0, 36, 0] },
  { p: 1, pos: [140, 66, 185], target: [0, 36, 0] },
]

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
