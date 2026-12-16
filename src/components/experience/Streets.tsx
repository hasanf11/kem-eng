'use client'

import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityModel, useLeaves } from './cityModel'
import { foliageMaterial, type SharedUniforms } from './materials'
import { BLOCK, GRID, rng, streetLines } from './world'

const TEXTURES = { map: '/experience/asphalt.webp', roughnessMap: '/experience/asphalt-rough.webp', paving: '/experience/paving.webp' }
useTexture.preload(Object.values(TEXTURES))

/** Street-light positions, shared with the street lights so trees keep clear of them. */
export function lampPoints(reach: number) {
  const pts: { x: number; z: number; yaw: number }[] = []
  const lim = GRID * BLOCK * reach
  for (const line of streetLines) {
    if (Math.abs(line) > lim) continue
    for (let s = -lim; s < lim; s += 16) {
      pts.push({ x: s, z: line - 5.6, yaw: 0 })
      pts.push({ x: line + 5.6, z: s + 8, yaw: -Math.PI / 2 })
    }
  }
  return pts
}

/** Street trees from leaf cards: a broad shade tree, an olive and a date palm. */
const TREE_TYPES = [
  { trunk: 'TreeBroadTrunk', leaves: 'TreeBroadLeaves' },
  { trunk: 'TreeOliveTrunk', leaves: 'TreeOliveLeaves' },
  { trunk: 'PalmTrunk', leaves: 'PalmLeaves' },
] as const

const tiles = (() => {
  const out: { x: number; z: number }[] = []
  for (let bx = -GRID; bx < GRID; bx++) for (let bz = -GRID; bz < GRID; bz++) out.push({ x: bx * BLOCK, z: bz * BLOCK })
  return out
})()

/** Roads, pavements, road markings, street trees and traffic signals. */
export function Streets({ uniforms, reach }: { uniforms: SharedUniforms; reach: number }) {
  const nodes = useCityModel()
  const tex = useTexture(TEXTURES)
  const pavement = useRef<THREE.InstancedMesh>(null)
  const markings = useRef<THREE.InstancedMesh>(null)
  const trunks = useRef<(THREE.InstancedMesh | null)[]>([])
  const crowns = useRef<(THREE.InstancedMesh | null)[]>([])
  const leaves = useLeaves()
  const leafMaterial = useMemo(() => foliageMaterial(uniforms, leaves, true), [uniforms, leaves])
  const signals = useRef<THREE.InstancedMesh>(null)
  const signalLamps = useRef<THREE.InstancedMesh>(null)

  // The road surface spans every block; the texture repeats every 8 m.
  const span = GRID * BLOCK * 2
  const centre = -BLOCK / 2
  useMemo(() => {
    for (const t of [tex.map, tex.roughnessMap]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.repeat.set(span / 8, span / 8)
      t.anisotropy = 8
    }
    tex.map.colorSpace = THREE.SRGBColorSpace
    tex.paving.wrapS = tex.paving.wrapT = THREE.RepeatWrapping
    tex.paving.colorSpace = THREE.SRGBColorSpace
    tex.paving.anisotropy = 8
  }, [tex, span])

  const trees = useMemo(() => {
    const rand = rng(5)
    const lamps = lampPoints(reach)
    const lim = GRID * BLOCK * reach
    const out: { x: number; z: number; s: number; r: number; type: number }[] = []
    for (const t of tiles) {
      if (Math.abs(t.x) > lim || Math.abs(t.z) > lim) continue
      if (t.x === 0 && t.z === 0) continue // the tower podium
      const plaza = t.x === 0 && t.z === BLOCK
      const spots: [number, number][] = []
      for (let s = -10.5; s <= 10.5; s += 7) spots.push([s, 13.7], [s, -13.7], [13.7, s], [-13.7, s])
      if (plaza) for (const a of [-7, 0, 7]) for (const b of [-7, 7]) spots.push([a, b])
      // each street side keeps one kind of tree; palms line the square
      const kinds = [0, 1, 2, 0].map(() => (rand() < 0.5 ? 0 : rand() < 0.55 ? 1 : 2))
      for (const [dx, dz] of spots) {
        const x = t.x + dx
        const z = t.z + dz
        if (lamps.some((l) => Math.hypot(l.x - x, l.z - z) < 3)) continue
        const side = Math.abs(dx) > 13 ? (dx > 0 ? 0 : 1) : Math.abs(dz) > 13 ? (dz > 0 ? 2 : 3) : -1
        const type = side < 0 ? 2 : kinds[side]
        out.push({ x, z, s: (type === 2 ? 0.9 : 0.8) + rand() * 0.35, r: rand() * Math.PI * 2, type })
      }
    }
    return out
  }, [reach])

  const treesByType = useMemo(() => TREE_TYPES.map((_, k) => trees.filter((t) => t.type === k)), [trees])

  const signalSpots = useMemo(() => {
    const lim = GRID * BLOCK * reach
    const out: { x: number; z: number; yaw: number; axis: 0 | 1; phase: number }[] = []
    const rand = rng(9)
    for (const lx of streetLines) {
      for (const lz of streetLines) {
        if (Math.abs(lx) > lim || Math.abs(lz) > lim) continue
        const phase = rand()
        for (const s of [
          { x: lx - 6.2, z: lz - 6.2, yaw: 0, axis: 0 as const },
          { x: lx + 6.2, z: lz + 6.2, yaw: -Math.PI / 2, axis: 1 as const },
        ]) {
          if (Math.abs(s.x) < 16 && Math.abs(s.z) < 16) continue // on the tower podium
          out.push({ ...s, phase })
        }
      }
    }
    return out
  }, [reach])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    const one = new THREE.Vector3(1, 1, 1)
    tiles.forEach((t, i) => {
      m.compose(new THREE.Vector3(t.x, 0, t.z), q.identity(), one)
      pavement.current?.setMatrixAt(i, m)
      markings.current?.setMatrixAt(i, m)
    })
    TREE_TYPES.forEach((_, k) => {
      treesByType[k].forEach((t, i) => {
        m.compose(new THREE.Vector3(t.x, 0.16, t.z), q.setFromAxisAngle(up, t.r), new THREE.Vector3(t.s, t.s, t.s))
        trunks.current[k]?.setMatrixAt(i, m)
        crowns.current[k]?.setMatrixAt(i, m)
      })
    })
    signalSpots.forEach((s, i) => {
      m.compose(new THREE.Vector3(s.x, 0.16, s.z), q.setFromAxisAngle(up, s.yaw), one)
      signals.current?.setMatrixAt(i, m)
      signalLamps.current?.setMatrixAt(i, m)
    })
    for (const r of [pavement, markings, signals, signalLamps]) if (r.current) r.current.instanceMatrix.needsUpdate = true
    for (const mesh of [...trunks.current, ...crowns.current]) if (mesh) mesh.instanceMatrix.needsUpdate = true
  }, [treesByType, signalSpots])

  // Signals cycle green, amber, red; the two directions of a crossing take turns.
  const lampColor = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }) => {
    const mesh = signalLamps.current
    if (!mesh) return
    const k = 1.2 + 2.4 * uniforms.uNight.value
    signalSpots.forEach((s, i) => {
      const t = (clock.elapsedTime / 18 + s.phase + s.axis * 0.5) % 1
      if (t < 0.42) lampColor.setRGB(0.1 * k, 1.0 * k, 0.45 * k)
      else if (t < 0.5) lampColor.setRGB(1.0 * k, 0.6 * k, 0.05 * k)
      else lampColor.setRGB(1.0 * k, 0.08 * k, 0.05 * k)
      mesh.setColorAt(i, lampColor)
    })
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}>
        <planeGeometry args={[span * 3, span * 3]} />
        <meshStandardMaterial color="#07090c" roughness={0.95} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[centre, 0, centre]} receiveShadow>
        <planeGeometry args={[span, span]} />
        <meshStandardMaterial map={tex.map} roughnessMap={tex.roughnessMap} color="#9aa0a8" roughness={1} metalness={0.05} envMapIntensity={1.1} />
      </mesh>
      <instancedMesh ref={pavement} args={[nodes.Pavement.geometry, undefined, tiles.length]} frustumCulled={false}>
        <meshStandardMaterial map={tex.paving} roughness={0.75} envMapIntensity={0.5} />
      </instancedMesh>
      <instancedMesh ref={markings} args={[nodes.Markings.geometry, undefined, tiles.length]} frustumCulled={false}>
        <meshStandardMaterial color="#c9ccce" emissive="#202225" roughness={0.55} polygonOffset polygonOffsetFactor={-2} />
      </instancedMesh>
      {TREE_TYPES.map((type, k) => {
        const n = treesByType[k].length
        return (
          <group key={type.trunk}>
            <instancedMesh
              ref={(el) => {
                trunks.current[k] = el
              }}
              args={[nodes[type.trunk].geometry, undefined, Math.max(1, n)]}
              count={n}
              frustumCulled={false}
            >
              <meshStandardMaterial color="#4a3a2c" emissive="#140d07" roughness={0.9} />
            </instancedMesh>
            <instancedMesh
              ref={(el) => {
                crowns.current[k] = el
              }}
              args={[nodes[type.leaves].geometry, leafMaterial, Math.max(1, n)]}
              count={n}
              frustumCulled={false}
            />
          </group>
        )
      })}
      <instancedMesh ref={signals} args={[nodes.SignalPole.geometry, undefined, Math.max(1, signalSpots.length)]} count={signalSpots.length} frustumCulled={false}>
        <meshStandardMaterial color="#1c1f23" metalness={0.6} roughness={0.45} />
      </instancedMesh>
      <instancedMesh ref={signalLamps} args={[nodes.SignalLamp.geometry, undefined, Math.max(1, signalSpots.length)]} count={signalSpots.length} frustumCulled={false}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
