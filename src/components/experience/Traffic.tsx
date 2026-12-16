'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CAR_TYPES, useCityModel } from './cityModel'
import type { SharedUniforms } from './materials'
import { CITY_EXTENT, rng, streetLines } from './world'

type Car = { type: number; axis: 'x' | 'z'; line: number; lane: number; dir: 1 | -1; speed: number; offset: number; color: THREE.Color }

/** The street the camera drives down at night (x = 60). */
const HERO_STREET = 60

const PAINT = ['#f1f2f3', '#0c0d10', '#9aa1a8', '#4b5158', '#1f2f4a', '#7a1414', '#e9e6dc', '#1d3b31', '#2b2e33', '#c4c9ce']
const BUS_PAINT = ['#e8e8e4', '#d8a520', '#1f5f8b']

function beamTexture(red: boolean) {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, red ? 64 : 120, 0, 32, red ? 64 : 120, red ? 40 : 120)
  grad.addColorStop(0, 'rgba(255,255,255,0.9)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 128)
  return new THREE.CanvasTexture(c)
}

/** Cars and buses modelled in Blender, driving on the right with lamps that light the wet road. */
export function Traffic({ uniforms, count }: { uniforms: SharedUniforms; count: number }) {
  const nodes = useCityModel()
  const bodies = useRef<(THREE.InstancedMesh | null)[]>([])
  const darks = useRef<(THREE.InstancedMesh | null)[]>([])
  const heads = useRef<THREE.InstancedMesh>(null)
  const tails = useRef<THREE.InstancedMesh>(null)
  const beams = useRef<THREE.InstancedMesh>(null)
  const glows = useRef<THREE.InstancedMesh>(null)
  const headMat = useRef<THREE.MeshBasicMaterial>(null)
  const tailMat = useRef<THREE.MeshBasicMaterial>(null)
  const beamMat = useRef<THREE.MeshBasicMaterial>(null)
  const glowMat = useRef<THREE.MeshBasicMaterial>(null)
  const textures = useMemo(() => ({ beam: beamTexture(false), glow: beamTexture(true) }), [])

  const { cars, perType } = useMemo(() => {
    const rand = rng(42)
    const lines = streetLines.filter((l) => Math.abs(l) < CITY_EXTENT * 0.8)
    const list: Car[] = Array.from({ length: count }, (_, i) => {
      const dir: 1 | -1 = rand() > 0.5 ? 1 : -1
      let r = rand()
      let type = 0
      for (; type < CAR_TYPES.length - 1; type++) {
        r -= CAR_TYPES[type].weight
        if (r < 0) break
      }
      const bus = CAR_TYPES[type].name === 'bus'
      return {
        type,
        // the first few always use the avenue seen at street level
        axis: i < 10 ? 'z' : rand() > 0.5 ? 'x' : 'z',
        line: i < 10 ? HERO_STREET : lines[Math.floor(rand() * lines.length)],
        // right-hand traffic: inner lane 1.25 m, outer lane 3.55 m from the centre line
        lane: bus || rand() > 0.5 ? 3.55 : 1.25,
        dir,
        speed: (9 + rand() * 8) * CAR_TYPES[type].speed,
        offset: rand() * CITY_EXTENT * 2,
        color: new THREE.Color(bus ? BUS_PAINT[Math.floor(rand() * BUS_PAINT.length)] : PAINT[Math.floor(rand() * PAINT.length)]),
      }
    })
    const counts = CAR_TYPES.map((_, k) => list.filter((c) => c.type === k).length)
    return { cars: list, perType: counts }
  }, [count])

  const tmp = useMemo(
    () => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3(1, 1, 1), e: new THREE.Euler(), flat: new THREE.Quaternion(), one: new THREE.Vector3(1, 1, 1) }),
    [],
  )
  const colorsSet = useRef(false)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const span = CITY_EXTENT * 2
    const { m, q, p, e, flat, one } = tmp
    const slot = CAR_TYPES.map(() => 0)
    cars.forEach((c, i) => {
      const type = CAR_TYPES[c.type]
      const travel = ((((c.offset + t * c.speed) % span) + span) % span) - CITY_EXTENT
      const along = c.dir * travel
      // facing +x the right-hand side is +z; facing +z it is -x
      const x = c.axis === 'x' ? along : c.line - c.dir * c.lane
      const z = c.axis === 'x' ? c.line + c.dir * c.lane : along
      const yaw = c.axis === 'x' ? (c.dir > 0 ? 0 : Math.PI) : c.dir > 0 ? -Math.PI / 2 : Math.PI / 2
      q.setFromEuler(e.set(0, yaw, 0))
      const fx = Math.cos(yaw)
      const fz = -Math.sin(yaw)
      const k = slot[c.type]++
      m.compose(p.set(x, 0, z), q, one)
      bodies.current[c.type]?.setMatrixAt(k, m)
      darks.current[c.type]?.setMatrixAt(k, m)
      if (!colorsSet.current) bodies.current[c.type]?.setColorAt(k, c.color)
      const half = type.length / 2
      m.compose(p.set(x + fx * (half + 0.02), type.lampY, z + fz * (half + 0.02)), q, one)
      heads.current?.setMatrixAt(i, m)
      m.compose(p.set(x - fx * (half + 0.02), type.tailY, z - fz * (half + 0.02)), q, one)
      tails.current?.setMatrixAt(i, m)
      // light thrown on the road ahead and the red glow behind
      flat.setFromEuler(e.set(-Math.PI / 2, 0, yaw - Math.PI / 2))
      m.compose(p.set(x + fx * (half + 6), 0.03, z + fz * (half + 6)), flat, tmp.s.set(5, 12, 1))
      beams.current?.setMatrixAt(i, m)
      m.compose(p.set(x - fx * (half + 1.2), 0.03, z - fz * (half + 1.2)), flat, tmp.s.set(3, 3, 1))
      glows.current?.setMatrixAt(i, m)
    })
    colorsSet.current = true
    for (const list of [bodies.current, darks.current]) for (const mesh of list) if (mesh) mesh.instanceMatrix.needsUpdate = true
    for (const r of [heads, tails, beams, glows]) if (r.current) r.current.instanceMatrix.needsUpdate = true
    for (const mesh of bodies.current) if (mesh?.instanceColor) mesh.instanceColor.needsUpdate = true
    const night = uniforms.uNight.value
    const n = 0.4 + night * 3.2
    headMat.current?.color.setRGB(n, n * 0.96, n * 0.88)
    tailMat.current?.color.setRGB(n * 1.1, n * 0.04, n * 0.03)
    if (beamMat.current) beamMat.current.opacity = 0.32 * night
    if (glowMat.current) glowMat.current.opacity = 0.35 * night
  })

  return (
    <group>
      {CAR_TYPES.map((type, k) => (
        <group key={type.name}>
          <instancedMesh
            ref={(el) => {
              bodies.current[k] = el
            }}
            args={[nodes[`Car_${type.name}`].geometry, undefined, Math.max(1, perType[k])]}
            count={perType[k]}
            frustumCulled={false}
          >
            <meshPhysicalMaterial metalness={0.55} roughness={0.32} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={1.3} />
          </instancedMesh>
          <instancedMesh
            ref={(el) => {
              darks.current[k] = el
            }}
            args={[nodes[`CarDark_${type.name}`].geometry, undefined, Math.max(1, perType[k])]}
            count={perType[k]}
            frustumCulled={false}
          >
            <meshStandardMaterial color="#07090b" metalness={0.4} roughness={0.12} envMapIntensity={1.4} />
          </instancedMesh>
        </group>
      ))}
      <instancedMesh ref={heads} args={[nodes.HeadLamp.geometry, undefined, count]} frustumCulled={false}>
        <meshBasicMaterial ref={headMat} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={tails} args={[nodes.TailLamp.geometry, undefined, count]} frustumCulled={false}>
        <meshBasicMaterial ref={tailMat} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={beams} args={[undefined, undefined, count]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={beamMat} map={textures.beam} color="#fff1d6" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </instancedMesh>
      <instancedMesh ref={glows} args={[undefined, undefined, count]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={glowMat} map={textures.glow} color="#ff2a1a" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </instancedMesh>
    </group>
  )
}
