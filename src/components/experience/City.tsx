'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BUILDING_TYPES, LARGE_TYPES, SMALL_TYPES, useCityModel } from './cityModel'
import { cityMaterial, type SharedUniforms } from './materials'
import { BLOCK, CITY_EXTENT, GRID, rng, STREET } from './world'

type Props = { uniforms: SharedUniforms; density: number }
type Placed = { x: number; z: number; s: number; rot: number }

/** Surrounding city: each plot gets one of the Blender building types that fits its size and height. */
export function City({ uniforms, density }: Props) {
  const nodes = useCityModel()
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([])

  const placed = useMemo(() => {
    const rand = rng(7)
    const pick = rng(11)
    const byType: Record<string, Placed[]> = Object.fromEntries(BUILDING_TYPES.map((n) => [n, []]))
    for (let bx = -GRID; bx < GRID; bx++) {
      for (let bz = -GRID; bz < GRID; bz++) {
        const cx = bx * BLOCK
        const cz = bz * BLOCK
        const dist = Math.hypot(cx, cz)
        if (dist < 1) continue // the KEM tower plot
        if (bx === 0 && bz === 1) continue // public square in front of the tower
        const nearTower = dist < BLOCK * 1.5
        if (rand() > density && dist > BLOCK * 1.5) continue
        const plot = BLOCK - STREET - 4
        const split = rand() > 0.45 ? 2 : 1
        const cell = plot / split
        for (let i = 0; i < split; i++) {
          for (let j = 0; j < split; j++) {
            if (split === 2 && rand() > 0.88) continue
            const falloff = Math.max(0.25, 1 - dist / (CITY_EXTENT * 1.05))
            const tall = rand() > 0.9 ? 2.2 : 1
            const h = nearTower ? 6 + rand() * 10 : (8 + rand() * 38 * falloff) * tall
            const w = cell * (0.68 + rand() * 0.24)
            const d = cell * (0.68 + rand() * 0.24)
            // the closest heights of the right footprint, one of the two at random
            const types = Math.min(w, d) < 14 ? SMALL_TYPES : LARGE_TYPES
            const ranked = [...types].sort((a, b) => Math.abs(a.h - h) - Math.abs(b.h - h))
            const type = ranked[pick() > 0.7 && ranked.length > 1 ? 1 : 0]
            const s = THREE.MathUtils.clamp(Math.min(w, d) / type.foot, 0.82, 1.2)
            byType[type.name].push({
              x: cx - plot / 2 + cell * (i + 0.5),
              z: cz - plot / 2 + cell * (j + 0.5),
              s,
              rot: Math.floor(pick() * 4) * (Math.PI / 2),
            })
          }
        }
      }
    }
    return byType
  }, [density])

  const material = useMemo(() => cityMaterial(uniforms), [uniforms])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    BUILDING_TYPES.forEach((name, k) => {
      const mesh = meshes.current[k]
      if (!mesh) return
      placed[name].forEach((b, i) => {
        m.compose(new THREE.Vector3(b.x, 0.16, b.z), q.setFromAxisAngle(up, b.rot), new THREE.Vector3(b.s, b.s, b.s))
        mesh.setMatrixAt(i, m)
      })
      mesh.instanceMatrix.needsUpdate = true
    })
  }, [placed])

  return (
    <group>
      {BUILDING_TYPES.map((name, k) => (
        <instancedMesh
          key={name}
          ref={(el) => {
            meshes.current[k] = el
          }}
          args={[nodes[name].geometry, material, Math.max(1, placed[name].length)]}
          count={placed[name].length}
          frustumCulled={false}
        />
      ))}
    </group>
  )
}
