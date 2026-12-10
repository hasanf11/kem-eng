'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { glassMaterial, type SharedUniforms } from './materials'
import { useExperience } from './store'
import { easeInOut } from './timeline'
import { CRANE, FLOOR_H, FLOORS, TOWER_W } from './world'

const COLS_PER_SIDE = 4
const COLUMNS = (COLS_PER_SIDE - 1) * 4

export type TowerUniforms = { uLit: { value: number }; uXray: { value: number } }

/** Where the crane is in its lifting cycle for the floor currently being built. */
export function craneCycle(build: number) {
  const exact = build * FLOORS
  const floorsDone = Math.min(FLOORS, Math.floor(exact))
  const f = exact - Math.floor(exact)
  return { floorsDone, f: floorsDone >= FLOORS ? 1 : f }
}

/** The KEM tower: slabs, core and columns rise floor by floor, then the glass closes. */
export function Tower({ uniforms, towerUniforms }: { uniforms: SharedUniforms; towerUniforms: TowerUniforms }) {
  const state = useExperience()
  const slabs = useRef<THREE.InstancedMesh>(null)
  const columns = useRef<THREE.InstancedMesh>(null)
  const core = useRef<THREE.Mesh>(null)
  const glass = useRef<THREE.InstancedMesh>(null)
  const crown = useRef<THREE.Mesh>(null)
  const crownMat = useRef<THREE.MeshBasicMaterial>(null)
  const workLights = useRef<THREE.Mesh>(null)
  const structure = useRef<THREE.MeshStandardMaterial[]>([])
  const stripMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0 }), [])

  const glassMat = useMemo(() => glassMaterial(uniforms, towerUniforms), [uniforms, towerUniforms])

  const columnOffsets = useMemo(() => {
    const out: [number, number][] = []
    const half = TOWER_W / 2 - 0.6
    for (let i = 0; i < COLS_PER_SIDE; i++) {
      const t = -half + (i * (half * 2)) / (COLS_PER_SIDE - 1)
      out.push([t, -half], [half, t], [-t, half], [-half, -t])
    }
    return out.slice(0, COLUMNS)
  }, [])

  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3() }), [])
  const sides = useMemo(
    () => [
      { pos: [0, TOWER_W / 2 + 0.15] as const, rot: 0 },
      { pos: [TOWER_W / 2 + 0.15, 0] as const, rot: Math.PI / 2 },
      { pos: [0, -TOWER_W / 2 - 0.15] as const, rot: Math.PI },
      { pos: [-TOWER_W / 2 - 0.15, 0] as const, rot: -Math.PI / 2 },
    ],
    [],
  )

  useFrame(() => {
    const { build, facade, xray } = state.current.phases
    // X-ray: the structure turns translucent so the services show through
    structure.current.forEach((mat) => {
      mat.opacity = 1 - 0.88 * xray
      mat.transparent = xray > 0.001
      mat.depthWrite = xray < 0.5
    })
    {
      const lit = towerUniforms.uLit.value
      stripMat.color.setRGB(0.12 * 6, 0.64 * 6, 0.7 * 6)
      stripMat.opacity = lit
    }
    const { floorsDone, f } = craneCycle(build)
    const { m, q, p, s } = tmp

    // Slabs and columns: floors placed so far
    if (slabs.current && columns.current) {
      for (let i = 0; i < FLOORS; i++) {
        const visible = i < floorsDone
        m.compose(p.set(0, (i + 1) * FLOOR_H, 0), q.identity(), visible ? s.set(TOWER_W + 0.6, 0.38, TOWER_W + 0.6) : s.set(0, 0, 0))
        slabs.current.setMatrixAt(i, m)
        columnOffsets.forEach(([cx, cz], c) => {
          m.compose(p.set(cx, i * FLOOR_H + FLOOR_H / 2, cz), q.identity(), visible ? s.set(0.55, FLOOR_H, 0.55) : s.set(0, 0, 0))
          columns.current!.setMatrixAt(i * COLUMNS + c, m)
        })
      }
      slabs.current.instanceMatrix.needsUpdate = true
      columns.current.instanceMatrix.needsUpdate = true
    }

    // Core rises slightly ahead of the slabs
    if (core.current) {
      const h = Math.max(0.01, Math.min(FLOORS, floorsDone + 1.2 * easeInOut(f)) * FLOOR_H)
      core.current.scale.set(1, h, 1)
      core.current.position.y = h / 2
    }

    // Glass façade closes from the bottom up
    if (glass.current) {
      for (let i = 0; i < FLOORS; i++) {
        const k = THREE.MathUtils.clamp(facade * (FLOORS + 4) - i, 0, 1)
        sides.forEach((side, si) => {
          const scaleY = k * FLOOR_H
          m.compose(
            p.set(side.pos[0], i * FLOOR_H + scaleY / 2 + 0.2, side.pos[1]),
            q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), side.rot),
            k > 0 ? s.set(TOWER_W + 0.3, scaleY, 0.12) : s.set(0, 0, 0),
          )
          glass.current!.setMatrixAt(i * 4 + si, m)
        })
      }
      glass.current.instanceMatrix.needsUpdate = true
    }

    // Work lights on the top deck while building
    if (workLights.current) {
      const building = build > 0 && build < 1
      workLights.current.visible = building && floorsDone > 0
      workLights.current.position.y = floorsDone * FLOOR_H + 0.6
    }

    // Crown appears with the façade
    if (crown.current && crownMat.current) {
      const top = FLOORS * FLOOR_H
      crown.current.position.y = top + 2.2
      crown.current.scale.setScalar(Math.max(0.0001, THREE.MathUtils.smoothstep(facade, 0.85, 1)))
      const lit = towerUniforms.uLit.value
      crownMat.current.color.setRGB(0.12 + lit * 0.4, 0.64 + lit * 2.2, 0.7 + lit * 2.4)
    }
  })

  return (
    <group>
      {/* site hoarding and podium */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[30, 0.2, 30]} />
        <meshStandardMaterial color="#1a1f27" roughness={0.9} />
      </mesh>
      <mesh ref={core} position={[0, 0, 0]}>
        <boxGeometry args={[6, 1, 6]} />
        <meshStandardMaterial ref={(m) => { if (m) structure.current[0] = m }} color="#9aa3ad" roughness={0.85} />
      </mesh>
      <instancedMesh ref={slabs} args={[undefined, undefined, FLOORS]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial ref={(m) => { if (m) structure.current[1] = m }} color="#b7bec6" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={columns} args={[undefined, undefined, FLOORS * COLUMNS]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial ref={(m) => { if (m) structure.current[2] = m }} color="#8d959e" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={glass} args={[undefined, glassMat, FLOORS * 4]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <mesh ref={workLights}>
        <boxGeometry args={[TOWER_W - 1, 0.15, TOWER_W - 1]} />
        <meshBasicMaterial color={[2.2, 1.9, 1.4]} toneMapped={false} transparent opacity={0.25} />
      </mesh>
      {/* corner light strips for the finished tower */}
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}${z}`} material={stripMat} position={[x * (TOWER_W / 2 + 0.25), (FLOORS * FLOOR_H) / 2, z * (TOWER_W / 2 + 0.25)]}>
            <boxGeometry args={[0.2, FLOORS * FLOOR_H, 0.2]} />
          </mesh>
        )),
      )}
      <mesh ref={crown}>
        <boxGeometry args={[TOWER_W + 0.6, 4, TOWER_W + 0.6]} />
        <meshBasicMaterial ref={crownMat} toneMapped={false} wireframe />
      </mesh>
    </group>
  )
}

/** Tower crane that climbs with the building and lifts each floor into place. */
export function Crane() {
  const state = useExperience()
  const mast = useRef<THREE.Group>(null)
  const top = useRef<THREE.Group>(null)
  const trolley = useRef<THREE.Group>(null)
  const cable = useRef<THREE.Mesh>(null)
  const load = useRef<THREE.Group>(null)
  const beacon = useRef<THREE.MeshBasicMaterial>(null)
  const root = useRef<THREE.Group>(null)

  const towerAngle = Math.atan2(-(0 - CRANE.z), 0 - CRANE.x) // angle in XZ toward the tower centre
  const pickAngle = Math.atan2(-(CRANE.pickup.z - CRANE.z), CRANE.pickup.x - CRANE.x)
  const towerR = Math.hypot(CRANE.x, CRANE.z)
  const pickR = Math.hypot(CRANE.pickup.x - CRANE.x, CRANE.pickup.z - CRANE.z)

  const braces = useMemo(() => Array.from({ length: 60 }, (_, i) => i), [])

  useFrame(({ clock }) => {
    const { build, facade } = state.current.phases
    const { floorsDone, f } = craneCycle(build)
    const topY = Math.max(24, (Math.min(FLOORS, floorsDone + 1) * FLOOR_H) + 12)

    if (mast.current) mast.current.scale.y = topY
    if (top.current) top.current.position.y = topY

    // 0-0.2 hoist at pickup · 0.2-0.6 slew to tower · 0.6-0.85 lower · 0.85-1 return
    let angle = pickAngle
    let radius = pickR
    let hookY = 1.5
    const placeY = (floorsDone + 1) * FLOOR_H + 0.6
    const clearY = topY - 6
    const ease = easeInOut
    if (f < 0.2) {
      hookY = THREE.MathUtils.lerp(1.5, clearY, ease(f / 0.2))
    } else if (f < 0.6) {
      const t = ease((f - 0.2) / 0.4)
      angle = THREE.MathUtils.lerp(pickAngle, towerAngle, t)
      radius = THREE.MathUtils.lerp(pickR, towerR, t)
      hookY = clearY
    } else if (f < 0.85) {
      angle = towerAngle
      radius = towerR
      hookY = THREE.MathUtils.lerp(clearY, placeY, ease((f - 0.6) / 0.25))
    } else {
      const t = ease((f - 0.85) / 0.15)
      angle = THREE.MathUtils.lerp(towerAngle, pickAngle, t)
      radius = THREE.MathUtils.lerp(towerR, pickR, t)
      hookY = THREE.MathUtils.lerp(placeY, clearY, t)
    }
    if (build <= 0) {
      angle = pickAngle + Math.sin(clock.elapsedTime * 0.2) * 0.1
      hookY = clearY
    }
    if (build >= 1) {
      angle = towerAngle + 0.9
      radius = CRANE.jib * 0.5
      hookY = topY - 4
    }

    if (top.current) top.current.rotation.y = angle
    if (trolley.current) trolley.current.position.x = radius
    if (cable.current) {
      const len = Math.max(0.5, topY - hookY)
      cable.current.scale.y = len
      cable.current.position.y = -len / 2
    }
    if (load.current) {
      load.current.position.y = hookY - topY
      const carrying = build > 0 && build < 1 && f < 0.85
      load.current.visible = carrying
    }
    if (beacon.current) {
      const on = Math.sin(clock.elapsedTime * 4) > 0.2
      const k = on ? 3 : 0.2
      beacon.current.color.setRGB(k, k * 0.05, k * 0.03)
    }
    // the crane leaves once the façade is closing
    if (root.current) {
      const away = THREE.MathUtils.smoothstep(facade, 0.6, 0.95)
      root.current.position.y = -away * (topY + 4)
      root.current.visible = away < 0.999
    }
  })

  const yellow = '#f2b705'
  return (
    <group ref={root}>
      <group position={[CRANE.x, 0, CRANE.z]}>
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[5, 1.2, 5]} />
          <meshStandardMaterial color="#3b4048" />
        </mesh>
        {/* lattice mast, scaled to the current height */}
        <group ref={mast}>
          {[-0.9, 0.9].flatMap((x) =>
            [-0.9, 0.9].map((z) => (
              <mesh key={`${x}${z}`} position={[x, 0.5, z]}>
                <boxGeometry args={[0.22, 1, 0.22]} />
                <meshStandardMaterial color={yellow} roughness={0.6} />
              </mesh>
            )),
          )}
          {braces.map((i) => (
            <mesh key={i} position={[0, (i + 0.5) / braces.length, i % 2 ? 0.9 : -0.9]} rotation={[0, 0, i % 4 < 2 ? 0.75 : -0.75]} scale={[1, 1 / braces.length, 1]}>
              <boxGeometry args={[2.4, 0.9, 0.1]} />
              <meshStandardMaterial color={yellow} roughness={0.6} />
            </mesh>
          ))}
        </group>
        <group ref={top}>
          {/* cab */}
          <mesh position={[1.6, -0.6, 1.4]}>
            <boxGeometry args={[1.6, 1.8, 1.6]} />
            <meshStandardMaterial color="#e5e7eb" emissive="#ffd28a" emissiveIntensity={0.25} />
          </mesh>
          {/* jib and counter-jib */}
          <mesh position={[CRANE.jib / 2, 0.6, 0]}>
            <boxGeometry args={[CRANE.jib, 1.2, 1.2]} />
            <meshStandardMaterial color={yellow} roughness={0.6} wireframe />
          </mesh>
          <mesh position={[CRANE.jib / 2, 0.05, 0]}>
            <boxGeometry args={[CRANE.jib, 0.12, 1.2]} />
            <meshStandardMaterial color={yellow} roughness={0.6} />
          </mesh>
          <mesh position={[-CRANE.counterJib / 2, 0.4, 0]}>
            <boxGeometry args={[CRANE.counterJib, 0.8, 1.6]} />
            <meshStandardMaterial color={yellow} roughness={0.6} />
          </mesh>
          <mesh position={[-CRANE.counterJib + 1.5, -0.6, 0]}>
            <boxGeometry args={[2.6, 2, 2]} />
            <meshStandardMaterial color="#6b7280" />
          </mesh>
          <mesh position={[0, 3, 0]}>
            <boxGeometry args={[0.5, 6, 0.5]} />
            <meshStandardMaterial color={yellow} />
          </mesh>
          <mesh position={[0, 6.2, 0]}>
            <sphereGeometry args={[0.35, 8, 8]} />
            <meshBasicMaterial ref={beacon} toneMapped={false} />
          </mesh>
          <mesh position={[CRANE.jib, 0.8, 0]}>
            <sphereGeometry args={[0.3, 8, 8]} />
            <meshBasicMaterial color={[3, 0.15, 0.1]} toneMapped={false} />
          </mesh>
          <group ref={trolley}>
            <mesh position={[0, -0.3, 0]}>
              <boxGeometry args={[1.4, 0.5, 1.4]} />
              <meshStandardMaterial color="#374151" />
            </mesh>
            <mesh ref={cable}>
              <boxGeometry args={[0.06, 1, 0.06]} />
              <meshBasicMaterial color="#cbd5e1" />
            </mesh>
            <group ref={load}>
              <mesh position={[0, -0.9, 0]}>
                <boxGeometry args={[0.6, 0.6, 0.6]} />
                <meshStandardMaterial color="#f59e0b" />
              </mesh>
              <mesh position={[0, -2.2, 0]}>
                <boxGeometry args={[TOWER_W * 0.8, 0.4, 3]} />
                <meshStandardMaterial color="#b7bec6" />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}
