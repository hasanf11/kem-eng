'use client'

import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { disciplineByCode, type DisciplineCode } from '@/content/disciplines'
import type { CaseStudySpec, Element, Stop } from '@/lib/caseStudies/types'

export type SceneProps = {
  spec: CaseStudySpec
  layers: Set<DisciplineCode>
  /** 0 = solid building, 1 = see-through. */
  xray: number
  /** Height above which the model is cut away. */
  cut: number
  stop: number
  reduced: boolean
  /** Marker buttons rendered over the canvas, one per stop; the scene keeps them on their 3D positions. */
  markers: React.RefObject<(HTMLElement | null)[]>
}

const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)

/** All elements of one discipline and shape, drawn as one instanced mesh. */
function ElementGroup({ items, color, shape, dim }: { items: Element[]; color: string; shape: 'box' | 'cyl'; dim: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.35,
        roughness: 0.5,
        metalness: 0.1,
        clippingPlanes: [plane],
        transparent: true,
      }),
    [color],
  )
  useEffect(() => () => material.dispose(), [material])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    items.forEach((e, i) => {
      m.compose(new THREE.Vector3(...e.p), q, new THREE.Vector3(...e.s))
      mesh.current?.setMatrixAt(i, m)
    })
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true
  }, [items])
  useFrame((_, dt) => {
    const goal = dim ? 0.12 : 1
    material.opacity += (goal - material.opacity) * (1 - Math.exp(-dt * 8))
    material.depthWrite = material.opacity > 0.6
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} material={material} frustumCulled={false}>
      {shape === 'box' ? <boxGeometry args={[1, 1, 1]} /> : <cylinderGeometry args={[1, 1, 1, 16]} />}
    </instancedMesh>
  )
}

function Building({ spec, xray }: { spec: CaseStudySpec; xray: number }) {
  const slabs = useRef<THREE.InstancedMesh>(null)
  const mats = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({ color: '#9fc6d1', roughness: 0.15, metalness: 0.1, transparent: true, clippingPlanes: [plane], side: THREE.DoubleSide }),
      basement: new THREE.MeshStandardMaterial({ color: '#2a3542', roughness: 0.9, transparent: true, clippingPlanes: [plane], side: THREE.DoubleSide }),
      roof: new THREE.MeshStandardMaterial({ color: '#4b5866', roughness: 0.8, transparent: true, clippingPlanes: [plane] }),
      existing: new THREE.MeshStandardMaterial({ color: '#3a4552', roughness: 0.9, transparent: true, opacity: 0.85, clippingPlanes: [plane] }),
      slab: new THREE.MeshStandardMaterial({ color: '#6f7d8b', roughness: 0.85, transparent: true, clippingPlanes: [plane] }),
      edge: new THREE.LineBasicMaterial({ color: '#8fd6df', transparent: true, opacity: 0.35, clippingPlanes: [plane] }),
    }),
    [],
  )
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])
  useFrame(() => {
    mats.shell.opacity = THREE.MathUtils.lerp(0.55, 0.08, xray)
    mats.shell.depthWrite = xray < 0.2
    mats.basement.opacity = THREE.MathUtils.lerp(0.9, 0.12, xray)
    mats.basement.depthWrite = xray < 0.2
    mats.roof.opacity = THREE.MathUtils.lerp(1, 0.2, xray)
    mats.slab.opacity = THREE.MathUtils.lerp(0.95, 0.25, xray)
    mats.slab.depthWrite = xray < 0.5
    mats.existing.opacity = THREE.MathUtils.lerp(0.9, 0.35, xray)
  })
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    spec.levels.forEach((l, i) => {
      m.compose(new THREE.Vector3(l.x ?? 0, l.y, l.z ?? 0), new THREE.Quaternion(), new THREE.Vector3(l.w, 0.25, l.d))
      slabs.current?.setMatrixAt(i, m)
    })
    if (slabs.current) slabs.current.instanceMatrix.needsUpdate = true
  }, [spec])
  const edges = useMemo(() => spec.masses.map((m) => new THREE.EdgesGeometry(new THREE.BoxGeometry(...m.s))), [spec])
  useEffect(() => () => edges.forEach((g) => g.dispose()), [edges])
  return (
    <group>
      <instancedMesh ref={slabs} args={[undefined, undefined, spec.levels.length]} material={mats.slab} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      {spec.masses.map((m, i) => (
        <group key={i} position={m.p}>
          <mesh material={mats[m.kind]} renderOrder={2}>
            <boxGeometry args={m.s} />
          </mesh>
          {m.kind !== 'roof' && <lineSegments geometry={edges[i]} material={mats.edge} />}
        </group>
      ))}
    </group>
  )
}

/** Keeps the DOM marker buttons on their 3D positions and hides those cut away or behind the camera. */
function MarkerTracker({ stops, cut, markers }: { stops: Stop[]; cut: number; markers: React.RefObject<(HTMLElement | null)[]> }) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    stops.forEach((s, i) => {
      const el = markers.current?.[i]
      if (!el || !s.marker) return
      v.set(...s.marker).project(camera)
      const hidden = v.z > 1 || s.marker[1] > cut + 0.5 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05
      el.style.visibility = hidden ? 'hidden' : 'visible'
      if (!hidden) el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -50%)`
    })
  })
  return null
}

/** Flies the camera to the active stop; the visitor can take over at any time. */
function CameraFlight({ stop, reduced, controls }: { stop: Stop; reduced: boolean; controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree()
  const flying = useRef(true)
  const goal = useMemo(() => ({ pos: new THREE.Vector3(...stop.camera), target: new THREE.Vector3(...stop.target) }), [stop])
  useEffect(() => {
    flying.current = true
    if (reduced && controls.current) {
      camera.position.copy(goal.pos)
      controls.current.target.copy(goal.target)
      controls.current.update()
      flying.current = false
    }
  }, [goal, reduced, camera, controls])
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const stopFlying = () => (flying.current = false)
    c.addEventListener('start', stopFlying)
    return () => c.removeEventListener('start', stopFlying)
  }, [controls])
  useFrame((_, dt) => {
    const c = controls.current
    if (!flying.current || !c) return
    const k = 1 - Math.exp(-dt * 2.6)
    camera.position.lerp(goal.pos, k)
    c.target.lerp(goal.target, k)
    c.update()
    if (camera.position.distanceTo(goal.pos) < 0.2 && c.target.distanceTo(goal.target) < 0.2) flying.current = false
  })
  return null
}

export function CaseStudyScene({ spec, layers, xray, cut, stop, reduced, markers }: SceneProps) {
  const { gl } = useThree()
  const controls = useRef<OrbitControlsImpl>(null)
  useEffect(() => {
    gl.localClippingEnabled = true
  }, [gl])
  useFrame(() => {
    plane.constant = cut
  })

  const groups = useMemo(() => {
    const out: { key: string; d: DisciplineCode; shape: 'box' | 'cyl'; items: Element[] }[] = []
    for (const e of spec.elements) {
      const key = `${e.d}-${e.shape}`
      let g = out.find((x) => x.key === key)
      if (!g) out.push((g = { key, d: e.d, shape: e.shape, items: [] }))
      g.items.push(e)
    }
    return out
  }, [spec])
  const focus = spec.stops[stop]?.d ?? null
  const radius = Math.max(spec.extent ?? spec.top - spec.bottom, 60)

  return (
    <>
      <color attach="background" args={['#070a0f']} />
      <fog attach="fog" args={['#070a0f', radius * 2.2, radius * 5]} />
      <hemisphereLight args={['#bcd7e6', '#141e2a', 1.1]} />
      <directionalLight position={[60, 120, 40]} intensity={1.6} />
      <directionalLight position={[-80, 40, -60]} intensity={0.5} color="#8fd6df" />
      <gridHelper args={[radius * 4, 40, '#1f3a44', '#121c24']} position={[0, 0.02, 0]} />
      <Building spec={spec} xray={xray} />
      {groups.map((g) =>
        layers.has(g.d) ? <ElementGroup key={g.key} items={g.items} color={disciplineByCode[g.d].color} shape={g.shape} dim={focus !== null && focus !== g.d} /> : null,
      )}
      <MarkerTracker stops={spec.stops} cut={cut} markers={markers} />
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={12}
        maxDistance={radius * 3}
        maxPolarAngle={Math.PI * 0.62}
        target={spec.stops[0].target}
      />
      <CameraFlight stop={spec.stops[stop]} reduced={reduced} controls={controls} />
    </>
  )
}
