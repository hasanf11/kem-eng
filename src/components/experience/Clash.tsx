'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { disciplineByCode } from '@/content/disciplines'
import { useExperience } from './store'
import { easeInOut, range } from './timeline'
import { FLOOR_H } from './world'

/** Floor where the BIM coordination clash is shown. */
export const CLASH_FLOOR = 10
const Y = (CLASH_FLOOR + 1) * FLOOR_H - 0.55

/** Services that cross the HVAC duct ring on the clash floor, and how each is re-routed. */
const CROSSINGS = [
  { code: 'PL' as const, x: -2.4, size: [0.3, 0.3, 4] as const, offset: -0.75 },
  { code: 'FF' as const, x: 1.2, size: [0.24, 0.24, 4] as const, offset: -0.6 },
  { code: 'EL' as const, x: 3.6, size: [0.7, 0.12, 4] as const, offset: 0.55 },
]

const red = new THREE.Color(4, 0.25, 0.2)
const green = new THREE.Color(0.3, 3.2, 1)

export function Clash() {
  const state = useExperience()
  const group = useRef<THREE.Group>(null)
  const pipes = useRef<(THREE.Mesh | null)[]>([])
  const markers = useRef<(THREE.Mesh | null)[]>([])
  const rings = useRef<(THREE.Mesh | null)[]>([])

  useFrame(({ clock }) => {
    const { clash, xray } = state.current.phases
    if (!group.current) return
    group.current.visible = xray > 0.05 && clash > 0
    const detect = range(clash, 0, 0.15)
    const reroute = easeInOut(range(clash, 0.45, 0.7))
    const resolved = range(clash, 0.7, 0.8)
    const pulse = 0.75 + 0.25 * Math.sin(clock.elapsedTime * 6)
    CROSSINGS.forEach((c, i) => {
      const pipe = pipes.current[i]
      if (pipe) pipe.position.y = Y + c.offset * reroute
      const marker = markers.current[i]
      const ring = rings.current[i]
      const col = red.clone().lerp(green, resolved)
      if (marker) {
        marker.scale.setScalar(Math.max(0.001, detect * (resolved > 0 ? 0.5 : 0.55 * pulse)))
        ;(marker.material as THREE.MeshBasicMaterial).color.copy(col)
      }
      if (ring) {
        ring.scale.setScalar(Math.max(0.001, detect * (1 + (1 - resolved) * 0.4 * Math.sin(clock.elapsedTime * 4 + i))))
        const m = ring.material as THREE.MeshBasicMaterial
        m.color.copy(col)
        m.opacity = 0.7 * detect
      }
    })
  })

  return (
    <group ref={group} visible={false}>
      {CROSSINGS.map((c, i) => (
        <group key={c.code}>
          <mesh
            ref={(m) => {
              pipes.current[i] = m
            }}
            position={[c.x, Y, 5]}
          >
            <boxGeometry args={c.size as unknown as [number, number, number]} />
            <meshBasicMaterial color={new THREE.Color(disciplineByCode[c.code].color).multiplyScalar(2.2)} toneMapped={false} />
          </mesh>
          <mesh
            ref={(m) => {
              markers.current[i] = m
            }}
            position={[c.x, Y, 5]}
          >
            <sphereGeometry args={[1, 16, 12]} />
            <meshBasicMaterial toneMapped={false} transparent opacity={0.85} />
          </mesh>
          <mesh
            ref={(m) => {
              rings.current[i] = m
            }}
            position={[c.x, Y, 5.6]}
          >
            <ringGeometry args={[0.7, 0.8, 40]} />
            <meshBasicMaterial toneMapped={false} transparent side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
