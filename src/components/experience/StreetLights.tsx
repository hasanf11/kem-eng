'use client'

import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityModel } from './cityModel'
import type { SharedUniforms } from './materials'
import { lampPoints } from './Streets'

/** Street lights (modelled in Blender) along every street; they warm up as the night falls. */
export function StreetLights({ uniforms, reach }: { uniforms: SharedUniforms; reach: number }) {
  const poles = useRef<THREE.InstancedMesh>(null)
  const heads = useRef<THREE.InstancedMesh>(null)
  const pools = useRef<THREE.InstancedMesh>(null)
  const headMat = useRef<THREE.MeshBasicMaterial>(null)
  const poolMat = useRef<THREE.MeshBasicMaterial>(null)

  const nodes = useCityModel()
  const points = useMemo(() => lampPoints(reach), [reach])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const poolQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
    const up = new THREE.Vector3(0, 1, 0)
    const one = new THREE.Vector3(1, 1, 1)
    points.forEach((pt, i) => {
      q.setFromAxisAngle(up, pt.yaw)
      m.compose(new THREE.Vector3(pt.x, 0.16, pt.z), q, one)
      poles.current?.setMatrixAt(i, m)
      heads.current?.setMatrixAt(i, m)
      // the light falls under the lamp head, 2.5 m out over the road
      const ox = Math.sin(pt.yaw) * 2.55
      const oz = Math.cos(pt.yaw) * 2.55
      m.compose(new THREE.Vector3(pt.x + ox, 0.18, pt.z + oz), poolQ, new THREE.Vector3(1, 1, 1))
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
      <instancedMesh ref={poles} args={[nodes.StreetPole.geometry, undefined, points.length]} frustumCulled={false}>
        <meshStandardMaterial color="#1c1f23" metalness={0.6} roughness={0.45} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[nodes.StreetLamp.geometry, undefined, points.length]} frustumCulled={false}>
        <meshBasicMaterial ref={headMat} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={pools} args={[undefined, undefined, points.length]} frustumCulled={false}>
        <circleGeometry args={[6.5, 24]} />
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
