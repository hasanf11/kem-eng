/** Shared layout of the city so every scene part agrees on streets and plots. */

export const BLOCK = 40 // distance between street centre lines
export const STREET = 10 // street width
export const GRID = 6 // blocks from the centre in each direction

export const FLOORS = 22
export const FLOOR_H = 3.4
export const TOWER_W = 16
export const TOWER_H = FLOORS * FLOOR_H

/** Street centre lines (both axes use the same offsets). */
export const streetLines: number[] = Array.from({ length: GRID * 2 }, (_, i) => (i - GRID) * BLOCK + BLOCK / 2)

export const CITY_EXTENT = GRID * BLOCK

/** Deterministic pseudo random numbers so the city looks the same on every visit. */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Crane position, next to the tower plot. */
export const CRANE = { x: 13, z: -13, jib: 34, counterJib: 11, pickup: { x: 30, z: 6 } }
