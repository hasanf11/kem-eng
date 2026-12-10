'use client'

import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { buildingMaterial, type SharedUniforms } from './materials'
import { BLOCK, CITY_EXTENT, GRID, rng, STREET, streetLines } from './world'

type Props = { uniforms: SharedUniforms; density: number }

/** Surrounding city blocks, streets and lane markings. */
export function City({ uniforms, density }: Props) {
  const buildings = useRef<THREE.InstancedMesh>(null)
  const dashes = useRef<THREE.InstancedMesh>(null)
  const ground = useRef<THREE.MeshStandardMaterial>(null)
  const roads = useRef<THREE.MeshStandardMaterial[]>([])
  const groundNight = useMemo(() => new THREE.Color('#0b0f15'), [])
  const groundDay = useMemo(() => new THREE.Color('#6f7a73'), [])
  const roadNight = useMemo(() => new THREE.Color('#06080b'), [])
  const roadDay = useMemo(() => new THREE.Color('#2e3338'), [])

  useFrame(() => {
    const d = uniforms.uDay.value
    ground.current?.color.copy(groundNight).lerp(groundDay, d)
    roads.current.forEach((m) => m.color.copy(roadNight).lerp(roadDay, d))
  })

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
  }, [layout, dashLayout])

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02} receiveShadow>
        <planeGeometry args={[CITY_EXTENT * 3, CITY_EXTENT * 3]} />
        <meshStandardMaterial ref={ground} color="#0b0f15" roughness={0.95} />
      </mesh>
      {streetLines.map((line) => (
        <group key={line}>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, line]}>
            <planeGeometry args={[CITY_EXTENT * 2, STREET]} />
            <meshStandardMaterial ref={(m) => { if (m && !roads.current.includes(m)) roads.current.push(m) }} color="#06080b" roughness={0.6} metalness={0.2} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[line, 0.006, 0]}>
            <planeGeometry args={[STREET, CITY_EXTENT * 2]} />
            <meshStandardMaterial ref={(m) => { if (m && !roads.current.includes(m)) roads.current.push(m) }} color="#06080b" roughness={0.6} metalness={0.2} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={dashes} args={[undefined, undefined, dashLayout.length]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#5c6670" transparent opacity={0.5} />
      </instancedMesh>
      <instancedMesh ref={buildings} args={[undefined, material, layout.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  )
}
