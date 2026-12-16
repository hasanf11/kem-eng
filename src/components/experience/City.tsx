'use client'

import { useGLTF } from '@react-three/drei'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { buildingMaterial, type SharedUniforms } from './materials'
import { BLOCK, CITY_EXTENT, GRID, rng, STREET, streetLines } from './world'

type Props = { uniforms: SharedUniforms; density: number }

/** Rooftop plant modelled in Blender (see scripts/blender/kem_assets.py). */
const ROOF_MODEL = '/experience/roofkit.glb'
useGLTF.preload(ROOF_MODEL, false, false)
const ROOF_KINDS = ['Roof0', 'Roof1', 'Roof2'] as const
type RoofNodes = Record<(typeof ROOF_KINDS)[number], THREE.Mesh>

/** Surrounding city blocks, streets and lane markings. */
export function City({ uniforms, density }: Props) {
  const buildings = useRef<THREE.InstancedMesh>(null)
  const dashes = useRef<THREE.InstancedMesh>(null)
  const roofs = useRef<(THREE.InstancedMesh | null)[]>([])
  const { nodes: roofNodes } = useGLTF(ROOF_MODEL, false, false) as unknown as { nodes: RoofNodes }

  const layout = useMemo(() => {
    const rand = rng(7)
    const items: { x: number; z: number; w: number; d: number; h: number }[] = []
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
            items.push({
              x: cx - plot / 2 + cell * (i + 0.5),
              z: cz - plot / 2 + cell * (j + 0.5),
              w,
              d,
              h,
            })
          }
        }
      }
    }
    return items
  }, [density])

  // Plant on the larger roofs, one of three kinds per building
  const roofLayout = useMemo(() => {
    const rand = rng(21)
    const kinds: { x: number; y: number; z: number; s: number; rot: number }[][] = ROOF_KINDS.map(() => [])
    for (const b of layout) {
      if (Math.min(b.w, b.d) < 7 || rand() > 0.8) continue
      const kind = Math.floor(rand() * ROOF_KINDS.length)
      kinds[kind].push({
        x: b.x + (rand() - 0.5) * b.w * 0.2,
        y: b.h,
        z: b.z + (rand() - 0.5) * b.d * 0.2,
        s: THREE.MathUtils.clamp(Math.min(b.w, b.d) / 10, 0.75, 1.5),
        rot: Math.floor(rand() * 4) * (Math.PI / 2),
      })
    }
    return kinds
  }, [layout])

  const dashLayout = useMemo(() => {
    const items: { x: number; z: number; rot: number }[] = []
    for (const line of streetLines) {
      for (let s = -CITY_EXTENT; s < CITY_EXTENT; s += 6) {
        items.push({ x: s, z: line, rot: 0 })
        items.push({ x: line, z: s, rot: Math.PI / 2 })
      }
    }
    return items
  }, [])

  const material = useMemo(() => buildingMaterial(uniforms), [uniforms])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const mesh = buildings.current
    if (mesh) {
      layout.forEach((b, i) => {
        m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), q, new THREE.Vector3(b.w, b.h, b.d))
        mesh.setMatrixAt(i, m)
      })
      mesh.instanceMatrix.needsUpdate = true
    }
    const dash = dashes.current
    if (dash) {
      dashLayout.forEach((d, i) => {
        m.compose(
          new THREE.Vector3(d.x, 0.03, d.z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, d.rot)),
          new THREE.Vector3(2.4, 0.22, 1),
        )
        dash.setMatrixAt(i, m)
      })
      dash.instanceMatrix.needsUpdate = true
    }
    roofLayout.forEach((items, k) => {
      const mesh = roofs.current[k]
      if (!mesh) return
      items.forEach((r, i) => {
        m.compose(new THREE.Vector3(r.x, r.y, r.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r.rot), new THREE.Vector3(r.s, r.s, r.s))
        mesh.setMatrixAt(i, m)
      })
      mesh.instanceMatrix.needsUpdate = true
    })
  }, [layout, dashLayout, roofLayout])

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02} receiveShadow>
        <planeGeometry args={[CITY_EXTENT * 3, CITY_EXTENT * 3]} />
        <meshStandardMaterial color="#0b0f15" roughness={0.95} />
      </mesh>
      {streetLines.map((line) => (
        <group key={line}>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, line]}>
            <planeGeometry args={[CITY_EXTENT * 2, STREET]} />
            <meshStandardMaterial color="#05070a" roughness={0.32} metalness={0.55} envMapIntensity={0.7} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[line, 0.006, 0]}>
            <planeGeometry args={[STREET, CITY_EXTENT * 2]} />
            <meshStandardMaterial color="#05070a" roughness={0.32} metalness={0.55} envMapIntensity={0.7} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={dashes} args={[undefined, undefined, dashLayout.length]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#5c6670" transparent opacity={0.5} />
      </instancedMesh>
      {ROOF_KINDS.map((kind, k) => (
        <instancedMesh
          key={kind}
          ref={(el) => {
            roofs.current[k] = el
          }}
          args={[roofNodes[kind].geometry, undefined, Math.max(1, roofLayout[k].length)]}
          count={roofLayout[k].length}
          frustumCulled={false}
        >
          <meshStandardMaterial color="#262a31" metalness={0.6} roughness={0.5} envMapIntensity={0.5} />
        </instancedMesh>
      ))}
      <instancedMesh ref={buildings} args={[undefined, material, layout.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  )
}
