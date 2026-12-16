import { useGLTF, useTexture } from '@react-three/drei'
import { useMemo } from 'react'
import { SRGBColorSpace } from 'three'
import type * as THREE from 'three'

/** City buildings, vehicles and street furniture modelled in Blender (scripts/blender/kem_city.py). */
export const CITY_MODEL = '/experience/city.glb'
useGLTF.preload(CITY_MODEL, false, false)

export const SMALL_TYPES = [
  { name: 'B2', h: 12.6, foot: 10 },
  { name: 'B0', h: 15.5, foot: 10 },
  { name: 'B1', h: 24.0, foot: 11 },
  { name: 'B3', h: 34.5, foot: 10 },
  { name: 'B4', h: 50.5, foot: 10 },
] as const

export const LARGE_TYPES = [
  { name: 'L6', h: 11.8, foot: 22 },
  { name: 'L0', h: 19.5, foot: 20 },
  { name: 'L2', h: 28.0, foot: 18 },
  { name: 'L5', h: 39.0, foot: 16 },
  { name: 'L1', h: 54.0, foot: 22 },
  { name: 'L4', h: 67.0, foot: 16 },
  { name: 'L3', h: 92.0, foot: 18 },
] as const

export const BUILDING_TYPES = [...SMALL_TYPES, ...LARGE_TYPES].map((t) => t.name)

export const CAR_TYPES = [
  { name: 'sedan', length: 4.7, lampY: 0.72, tailY: 0.8, speed: 1, weight: 0.4 },
  { name: 'hatch', length: 4.0, lampY: 0.72, tailY: 0.85, speed: 1, weight: 0.25 },
  { name: 'suv', length: 4.85, lampY: 0.85, tailY: 1.05, speed: 1, weight: 0.27 },
  { name: 'bus', length: 11.7, lampY: 0.75, tailY: 0.9, speed: 0.7, weight: 0.08 },
] as const

export type CityNodes = Record<string, THREE.Mesh>

export function useCityModel() {
  return useGLTF(CITY_MODEL, false, false).nodes as unknown as CityNodes
}

/** Leaf atlas for every tree and planter (scripts/blender/foliage.py). */
export const LEAVES = '/experience/leaves.webp'
useTexture.preload(LEAVES)

export function useLeaves() {
  const map = useTexture(LEAVES)
  useMemo(() => {
    // the models carry glTF UVs, which expect an unflipped image
    map.flipY = false
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    map.needsUpdate = true
  }, [map])
  return map
}
