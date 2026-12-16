'use client'

import { useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLeaves } from './cityModel'
import { foliageMaterial, glassMaterial, type SharedUniforms } from './materials'
import { useExperience } from './store'
import { easeInOut } from './timeline'
import { CRANE, FLOOR_H, FLOORS, TOWER_W } from './world'

const COLS_PER_SIDE = 4
const COLUMNS = (COLS_PER_SIDE - 1) * 4
const HALF_FLOORS = Math.ceil(FLOORS / 2)

/**
 * The KEM tower, modelled in Blender after KEM's "Tower with curved balconies" design
 * (scripts/blender/kem_assets.py). Plain glTF: no decoders needed.
 */
export const TOWER_MODEL = '/experience/tower.glb'
useGLTF.preload(TOWER_MODEL, false, false)
const SCREEN = { map: '/experience/screen.webp', glow: '/experience/screen-glow.webp' }
useTexture.preload(Object.values(SCREEN))

type TowerPart =
  | 'SlabA' | 'SlabB' | 'GreenA' | 'GreenB' | 'SoffitA' | 'SoffitB' | 'Column' | 'Glass' | 'Frame'
  | 'Crown' | 'CrownGreen' | 'CrownGlow' | 'Base' | 'BaseScreen' | 'BaseGlass' | 'BaseGreen'
  | 'Podium' | 'PodiumGlow' | 'Trees' | 'TreeTrunks'
type TowerNodes = Record<TowerPart, THREE.Mesh>

export type TowerUniforms = { uLit: { value: number }; uXray: { value: number } }

/** Where the crane is in its lifting cycle for the floor currently being built. */
export function craneCycle(build: number) {
  const exact = build * FLOORS
  const floorsDone = Math.min(FLOORS, Math.floor(exact))
  const f = exact - Math.floor(exact)
  return { floorsDone, f: floorsDone >= FLOORS ? 1 : f }
}

const WARM = new THREE.Color(1.0, 0.78, 0.52)
const WHITE = new THREE.Color('#e9e5dd')
/** In the X-ray the white balconies turn into a dark, faint shell so the services stand out. */
const GHOST = new THREE.Color('#1c2833')

/** The KEM tower: slabs with their curved balconies, core and columns rise floor by floor, then the glass, planting and podium screen close in. */
export function Tower({ uniforms, towerUniforms }: { uniforms: SharedUniforms; towerUniforms: TowerUniforms }) {
  const state = useExperience()
  const { nodes } = useGLTF(TOWER_MODEL, false, false) as unknown as { nodes: TowerNodes }
  const screenTex = useTexture(SCREEN)
  // alternate floors use the two balcony versions (A for even floors, B for odd)
  const slabs = useRef<(THREE.InstancedMesh | null)[]>([])
  const greens = useRef<(THREE.InstancedMesh | null)[]>([])
  const soffits = useRef<(THREE.InstancedMesh | null)[]>([])
  const columns = useRef<THREE.InstancedMesh>(null)
  const core = useRef<THREE.Mesh>(null)
  const glass = useRef<THREE.InstancedMesh>(null)
  const frame = useRef<THREE.InstancedMesh>(null)
  const crown = useRef<THREE.Group>(null)
  const base = useRef<THREE.Group>(null)
  const workLights = useRef<THREE.Mesh>(null)
  const structure = useRef<THREE.MeshStandardMaterial[]>([])
  const glowMats = useRef<THREE.MeshBasicMaterial[]>([])
  const whiteMats = useRef<THREE.MeshStandardMaterial[]>([])
  const podiumGlow = useRef<THREE.MeshBasicMaterial>(null)
  const screenMat = useRef<THREE.MeshStandardMaterial>(null)
  const baseGlassMat = useRef<THREE.MeshStandardMaterial>(null)
  const outlineMat = useRef<THREE.LineBasicMaterial>(null)
  const podiumTrees = useRef<THREE.Group>(null)
  const baseGreen = useRef<THREE.Mesh>(null)
  const crownGreen = useRef<THREE.Mesh>(null)

  const glassMat = useMemo(() => glassMaterial(uniforms, towerUniforms), [uniforms, towerUniforms])
  const outline = useMemo(() => {
    const edges = [nodes.SlabA.geometry, nodes.SlabB.geometry].map((g) => new THREE.EdgesGeometry(g, 40))
    const floors = Array.from({ length: FLOORS }, (_, i) => edges[i % 2].clone().translate(0, (i + 1) * FLOOR_H, 0))
    const merged = mergeGeometries(floors)
    for (const g of [...edges, ...floors]) g.dispose()
    return merged
  }, [nodes])
  const leaves = useLeaves()
  const leafMat = useMemo(() => foliageMaterial(uniforms, leaves), [uniforms, leaves])

  useMemo(() => {
    for (const t of [screenTex.map, screenTex.glow]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.anisotropy = 8
    }
    screenTex.map.colorSpace = THREE.SRGBColorSpace
  }, [screenTex])

  const columnOffsets = useMemo(() => {
    const out: [number, number][] = []
    const half = TOWER_W / 2 - 2.2 // inside the rounded nose
    for (let i = 0; i < COLS_PER_SIDE; i++) {
      const t = -half + (i * (half * 2)) / (COLS_PER_SIDE - 1)
      out.push([t, -half], [half, t], [-t, half], [-half, -t])
    }
    return out.slice(0, COLUMNS)
  }, [])

  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3() }), [])
  const glowColor = useMemo(() => new THREE.Color(), [])

  useFrame(() => {
    const { build, facade, xray } = state.current.phases
    const top = FLOORS * FLOOR_H
    const lit = towerUniforms.uLit.value
    const night = uniforms.uNight.value
    // X-ray: the structure turns translucent so the services show through
    structure.current.forEach((mat) => {
      mat.opacity = 1 - 0.94 * xray
      mat.transparent = xray > 0.001
      mat.depthWrite = xray < 0.5
    })
    const { floorsDone, f } = craneCycle(build)
    const { m, q, p, s } = tmp
    const planting = xray < 0.5
    // in the X-ray all planting steps aside so the camera can get close to the equipment
    for (const r of [podiumTrees, baseGreen, crownGreen]) if (r.current) r.current.visible = planting

    for (let i = 0; i < FLOORS; i++) {
      const visible = i < floorsDone
      const k = THREE.MathUtils.clamp(facade * (FLOORS + 4) - i, 0, 1)
      const v = i % 2
      const j = Math.floor(i / 2)
      const y = (i + 1) * FLOOR_H
      m.compose(p.set(0, y, 0), q.identity(), visible ? s.set(1, 1, 1) : s.set(0, 0, 0))
      slabs.current[v]?.setMatrixAt(j, m)
      // planters grow in and balcony lights switch on as each floor is finished
      const g = visible && planting ? THREE.MathUtils.smoothstep(k, 0.3, 1) : 0
      m.compose(p.set(0, y, 0), q.identity(), g > 0 ? s.set(g, g, g) : s.set(0, 0, 0))
      greens.current[v]?.setMatrixAt(j, m)
      m.compose(p.set(0, y, 0), q.identity(), visible && k >= 1 && planting ? s.set(1, 1, 1) : s.set(0, 0, 0))
      soffits.current[v]?.setMatrixAt(j, m)
      columnOffsets.forEach(([cx, cz], c) => {
        m.compose(p.set(cx, i * FLOOR_H + FLOOR_H / 2, cz), q.identity(), visible ? s.set(1, FLOOR_H, 1) : s.set(0, 0, 0))
        columns.current?.setMatrixAt(i * COLUMNS + c, m)
      })
      // glass and mullions close from the bottom up
      m.compose(p.set(0, i * FLOOR_H + 0.2, 0), q.identity(), k > 0 ? s.set(1, k * FLOOR_H, 1) : s.set(0, 0, 0))
      glass.current?.setMatrixAt(i, m)
      frame.current?.setMatrixAt(i, m)
    }
    for (const list of [slabs.current, greens.current, soffits.current]) for (const mesh of list) if (mesh) mesh.instanceMatrix.needsUpdate = true
    for (const r of [columns, glass, frame]) if (r.current) r.current.instanceMatrix.needsUpdate = true

    // Core rises slightly ahead of the slabs
    if (core.current) {
      const h = Math.max(0.01, Math.min(FLOORS, floorsDone + 1.2 * easeInOut(f)) * FLOOR_H)
      core.current.scale.set(1, h, 1)
      core.current.position.y = h / 2
    }

    // Work lights on the top deck while building
    if (workLights.current) {
      workLights.current.visible = build > 0 && build < 1 && floorsDone > 0
      workLights.current.position.y = floorsDone * FLOOR_H + 0.6
    }

    // Podium screen rises with the first floors of glass; roof garden tops out the façade
    if (base.current) {
      const grow = THREE.MathUtils.smoothstep(facade, 0.0, 0.14)
      base.current.scale.set(1, Math.max(0.0001, grow), 1)
      base.current.visible = grow > 0.001
    }
    if (crown.current) {
      crown.current.position.y = top + 0.2
      const grow = THREE.MathUtils.smoothstep(facade, 0.85, 1)
      crown.current.scale.set(1, Math.max(0.0001, grow), 1)
      crown.current.visible = grow > 0.001
    }

    // Warm light under every balcony, in the roof pavilion and behind the podium screen
    const off = 1 - xray
    glowColor.copy(WARM).multiplyScalar((0.25 + 2.4 * lit) * (0.3 + 0.7 * night) * off)
    glowMats.current.forEach((mat) => mat.color.copy(glowColor))
    // the white balcony bands catch that light, as in KEM's evening renders
    const bounce = (0.16 + 0.4 * lit) * night
    whiteMats.current.forEach((mat) => {
      mat.emissiveIntensity = bounce * off
      mat.color.copy(WHITE).lerp(GHOST, xray)
    })
    if (screenMat.current) screenMat.current.emissiveIntensity = (0.4 + 1.6 * lit) * night * off
    if (baseGlassMat.current) baseGlassMat.current.emissiveIntensity = (0.3 + 1.2 * lit) * night * off
    // a faint blueprint outline of every floor keeps the building's shape readable
    if (outlineMat.current) {
      outlineMat.current.opacity = 0.16 * xray
      outlineMat.current.visible = xray > 0.01
    }
    if (podiumGlow.current) {
      const n = 0.4 + 2 * night
      podiumGlow.current.color.setRGB(0.1 * n, 0.64 * n, 0.72 * n)
    }
  })

  const addStructure = (i: number) => (mat: THREE.MeshStandardMaterial | null) => {
    if (mat) structure.current[i] = mat
  }
  const addWhite = (i: number, structureIndex?: number) => (mat: THREE.MeshStandardMaterial | null) => {
    if (!mat) return
    whiteMats.current[i] = mat
    if (structureIndex !== undefined) structure.current[structureIndex] = mat
  }
  const addGlow = (i: number) => (mat: THREE.MeshBasicMaterial | null) => {
    if (mat) glowMats.current[i] = mat
  }
  const white = { color: '#e9e5dd', emissive: '#ffdcb4', roughness: 0.42, envMapIntensity: 1.1 }

  return (
    <group>
      {/* podium, plaza and planting */}
      <mesh geometry={nodes.Podium.geometry} receiveShadow>
        <meshStandardMaterial color="#20242b" roughness={0.55} metalness={0.15} envMapIntensity={0.8} />
      </mesh>
      <mesh geometry={nodes.PodiumGlow.geometry}>
        <meshBasicMaterial ref={podiumGlow} toneMapped={false} />
      </mesh>
      <group ref={podiumTrees}>
        <mesh geometry={nodes.TreeTrunks.geometry}>
          <meshStandardMaterial color="#4a3a2c" emissive="#140d07" roughness={0.9} />
        </mesh>
        <mesh geometry={nodes.Trees.geometry} material={leafMat} />
      </group>
      <mesh ref={core} position={[0, 0, 0]}>
        <boxGeometry args={[6, 1, 6]} />
        <meshStandardMaterial ref={addStructure(0)} color="#9aa3ad" roughness={0.85} />
      </mesh>
      {(['A', 'B'] as const).map((v, i) => (
        <group key={v}>
          <instancedMesh
            ref={(el) => {
              slabs.current[i] = el
            }}
            args={[nodes[`Slab${v}`].geometry, undefined, HALF_FLOORS]}
            frustumCulled={false}
          >
            <meshStandardMaterial ref={addWhite(i, 1 + i)} {...white} />
          </instancedMesh>
          <instancedMesh
            ref={(el) => {
              greens.current[i] = el
            }}
            args={[nodes[`Green${v}`].geometry, leafMat, HALF_FLOORS]}
            frustumCulled={false}
          />
          <instancedMesh
            ref={(el) => {
              soffits.current[i] = el
            }}
            args={[nodes[`Soffit${v}`].geometry, undefined, HALF_FLOORS]}
            frustumCulled={false}
          >
            <meshBasicMaterial ref={addGlow(i)} toneMapped={false} />
          </instancedMesh>
        </group>
      ))}
      <instancedMesh ref={columns} args={[nodes.Column.geometry, undefined, FLOORS * COLUMNS]} frustumCulled={false}>
        <meshStandardMaterial ref={addStructure(3)} color="#9aa2ab" roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={frame} args={[nodes.Frame.geometry, undefined, FLOORS]} frustumCulled={false}>
        <meshStandardMaterial ref={addStructure(4)} color="#aab3bf" metalness={0.9} roughness={0.26} envMapIntensity={2.4} />
      </instancedMesh>
      <instancedMesh ref={glass} args={[nodes.Glass.geometry, glassMat, FLOORS]} frustumCulled={false} renderOrder={2} />
      <lineSegments geometry={outline} frustumCulled={false} renderOrder={3}>
        <lineBasicMaterial ref={outlineMat} color="#cbd5e1" transparent opacity={0} depthWrite={false} toneMapped={false} visible={false} />
      </lineSegments>
      <mesh ref={workLights}>
        <boxGeometry args={[TOWER_W - 1, 0.15, TOWER_W - 1]} />
        <meshBasicMaterial color={[2.2, 1.9, 1.4]} toneMapped={false} transparent opacity={0.25} />
      </mesh>
      {/* podium: shop glazing, perforated screen and planter ledge */}
      <group ref={base}>
        <mesh geometry={nodes.Base.geometry}>
          <meshStandardMaterial ref={addWhite(2, 5)} {...white} />
        </mesh>
        <mesh geometry={nodes.BaseScreen.geometry}>
          <meshStandardMaterial
            ref={(mat) => {
              if (mat) {
                structure.current[6] = mat
                screenMat.current = mat
              }
            }}
            map={screenTex.map}
            emissiveMap={screenTex.glow}
            emissive={WARM}
            metalness={0.5}
            roughness={0.4}
            envMapIntensity={1.2}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh geometry={nodes.BaseGlass.geometry}>
          <meshStandardMaterial ref={baseGlassMat} color="#0b1418" emissive={WARM} metalness={0.2} roughness={0.08} envMapIntensity={1.5} />
        </mesh>
        <mesh ref={baseGreen} geometry={nodes.BaseGreen.geometry} material={leafMat} />
      </group>
      {/* roof: tall white band, glass pavilion and roof garden */}
      <group ref={crown}>
        <mesh geometry={nodes.Crown.geometry}>
          <meshStandardMaterial ref={addWhite(3, 7)} {...white} />
        </mesh>
        <mesh ref={crownGreen} geometry={nodes.CrownGreen.geometry} material={leafMat} />
        <mesh geometry={nodes.CrownGlow.geometry}>
          <meshBasicMaterial ref={addGlow(2)} toneMapped={false} />
        </mesh>
      </group>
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
