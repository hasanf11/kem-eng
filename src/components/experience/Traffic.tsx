'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { SharedUniforms } from './materials'
import { CITY_EXTENT, rng, streetLines } from './world'

type Car = { axis: 'x' | 'z'; line: number; lane: number; dir: 1 | -1; speed: number; offset: number; color: THREE.Color }

const BODY_COLORS = ['#1b2430', '#e5e7eb', '#0f172a', '#7f1d1d', '#334155', '#94a3b8', '#1e3a8a']

/** Cars driving along the streets, with headlights and tail lights. */
export function Traffic({ uniforms, count }: { uniforms: SharedUniforms; count: number }) {
  const bodies = useRef<THREE.InstancedMesh>(null)
  const fronts = useRef<THREE.InstancedMesh>(null)
  const backs = useRef<THREE.InstancedMesh>(null)
  const frontMat = useRef<THREE.MeshBasicMaterial>(null)
  const backMat = useRef<THREE.MeshBasicMaterial>(null)

  const cars = useMemo<Car[]>(() => {
    const rand = rng(42)
    const lines = streetLines.filter((l) => Math.abs(l) < CITY_EXTENT * 0.8)
    return Array.from({ length: count }, () => {
      const dir: 1 | -1 = rand() > 0.5 ? 1 : -1
      return {
        axis: rand() > 0.5 ? 'x' : 'z',
        line: lines[Math.floor(rand() * lines.length)],
        lane: dir * (1.4 + (rand() > 0.5 ? 1.6 : 0)),
        dir,
        speed: 9 + rand() * 9,
        offset: rand() * CITY_EXTENT * 2,
        color: new THREE.Color(BODY_COLORS[Math.floor(rand() * BODY_COLORS.length)]),
      }
    })
  }, [count])

  const tmp = useMemo(
    () => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3(), e: new THREE.Euler() }),
    [],
  )

  const colorsSet = useRef(false)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const span = CITY_EXTENT * 2
    const { m, q, p, s, e } = tmp
    cars.forEach((c, i) => {
      const travel = (((c.offset + t * c.speed) % span) + span) % span - CITY_EXTENT
      const along = c.dir * travel
      const across = c.line + c.lane
      const x = c.axis === 'x' ? along : across
      const z = c.axis === 'x' ? across : along
      const yaw = c.axis === 'x' ? (c.dir > 0 ? 0 : Math.PI) : c.dir > 0 ? -Math.PI / 2 : Math.PI / 2
      q.setFromEuler(e.set(0, yaw, 0))
      const fx = Math.cos(yaw)
      const fz = -Math.sin(yaw)
      m.compose(p.set(x, 0.75, z), q, s.set(4.2, 1.3, 1.9))
      bodies.current?.setMatrixAt(i, m)
      m.compose(p.set(x + fx * 2.12, 0.7, z + fz * 2.12), q, s.set(0.08, 0.3, 1.6))
      fronts.current?.setMatrixAt(i, m)
      m.compose(p.set(x - fx * 2.12, 0.8, z - fz * 2.12), q, s.set(0.08, 0.25, 1.6))
      backs.current?.setMatrixAt(i, m)
      if (!colorsSet.current) bodies.current?.setColorAt(i, c.color)
    })
    colorsSet.current = true
    for (const r of [bodies, fronts, backs]) if (r.current) r.current.instanceMatrix.needsUpdate = true
    if (bodies.current?.instanceColor) bodies.current.instanceColor.needsUpdate = true
    const n = 0.35 + uniforms.uNight.value * 3
    frontMat.current?.color.setRGB(n, n * 0.95, n * 0.85)
    backMat.current?.color.setRGB(n * 1.2, n * 0.05, n * 0.05)
  })

  return (
    <group>
      <instancedMesh ref={bodies} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.35} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={fronts} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial ref={frontMat} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={backs} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial ref={backMat} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
