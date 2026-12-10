'use client'

import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { SharedUniforms } from './materials'
import { CITY_EXTENT, STREET, streetLines } from './world'

const SPACING = 16

/** Street lights along every street; they warm up as the night falls. */
export function StreetLights({ uniforms, reach }: { uniforms: SharedUniforms; reach: number }) {
  const poles = useRef<THREE.InstancedMesh>(null)
  const heads = useRef<THREE.InstancedMesh>(null)
  const pools = useRef<THREE.InstancedMesh>(null)
  const headMat = useRef<THREE.MeshBasicMaterial>(null)
  const poolMat = useRef<THREE.MeshBasicMaterial>(null)

  const points = useMemo(() => {
    const pts: [number, number][] = []
    const lim = CITY_EXTENT * reach
    for (const line of streetLines) {
      if (Math.abs(line) > lim) continue
      for (let s = -lim; s < lim; s += SPACING) {
        pts.push([s, line - STREET / 2 - 0.6])
        pts.push([line + STREET / 2 + 0.6, s + SPACING / 2])
      }
    }
    return pts
  }, [reach])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const poolQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
    points.forEach(([x, z], i) => {
      m.compose(new THREE.Vector3(x, 3, z), q, new THREE.Vector3(1, 1, 1))
      poles.current?.setMatrixAt(i, m)
      m.compose(new THREE.Vector3(x, 6.1, z), q, new THREE.Vector3(1, 1, 1))
      heads.current?.setMatrixAt(i, m)
      m.compose(new THREE.Vector3(x, 0.04, z), poolQ, new THREE.Vector3(1, 1, 1))
      pools.current?.setMatrixAt(i, m)
    })
    for (const r of [poles, heads, pools]) if (r.current) r.current.instanceMatrix.needsUpdate = true
  }, [points])

  const poolTexture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  }, [])

  useFrame(() => {
    const n = uniforms.uNight.value
    const on = THREE.MathUtils.smoothstep(n, 0.25, 0.6)
    if (headMat.current) headMat.current.color.setRGB(0.25 + 3.2 * on, 0.2 + 2.3 * on, 0.12 + 1.1 * on)
    if (poolMat.current) poolMat.current.opacity = 0.55 * on
  })

  return (
    <group>
      <instancedMesh ref={poles} args={[undefined, undefined, points.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.08, 0.12, 6, 5]} />
        <meshStandardMaterial color="#20262e" />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, points.length]} frustumCulled={false}>
        <sphereGeometry args={[0.28, 8, 6]} />
        <meshBasicMaterial ref={headMat} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={pools} args={[undefined, undefined, points.length]} frustumCulled={false}>
        <circleGeometry args={[5, 20]} />
        <meshBasicMaterial
          ref={poolMat}
          map={poolTexture}
          color="#ffb46b"
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
    </group>
  )
}
