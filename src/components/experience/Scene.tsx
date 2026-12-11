'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { City } from './City'
import { createSharedUniforms, skyMaterial } from './materials'
import { useExperience } from './store'
import { StreetLights } from './StreetLights'
import { sampleCamera } from './timeline'
import { Clash } from './Clash'
import { Systems } from './Systems'
import { Crane, Tower, type TowerUniforms } from './Tower'
import { Traffic } from './Traffic'

const duskFog = new THREE.Color('#3a2a3e')
const nightFog = new THREE.Color('#05090e')
const dayFog = new THREE.Color('#b4c4d2')
const duskSun = new THREE.Color('#ff9a5c')
const nightSun = new THREE.Color('#5b7ea8')
const daySun = new THREE.Color('#fff3df')
const nightHemi = new THREE.Color('#8fb3d9')
const dayHemi = new THREE.Color('#d6e7f5')
const nightClear = new THREE.Color('#070a0f')
const dayClear = new THREE.Color('#cfe0ec')

function CameraRig() {
  const state = useExperience()
  const { camera, pointer, size } = useThree()
  const look = useRef(new THREE.Vector3())
  const desired = useMemo(() => ({ pos: new THREE.Vector3(), target: new THREE.Vector3() }), [])
  const first = useRef(true)

  useFrame((_, dt) => {
    const { pos, target } = sampleCamera(state.current.progress)
    const portrait = size.width < size.height
    const pull = portrait ? 1.45 : 1
    desired.target.set(...target)
    desired.pos.set(...pos).sub(desired.target).multiplyScalar(pull).add(desired.target)
    // subtle parallax from the pointer
    desired.pos.x += pointer.x * 4
    desired.pos.y += pointer.y * 2
    const k = first.current ? 1 : 1 - Math.exp(-dt * 5)
    first.current = false
    camera.position.lerp(desired.pos, k)
    look.current.lerp(desired.target, k)
    camera.lookAt(look.current)
  })
  return null
}

function Atmosphere({ uniforms, day }: { uniforms: ReturnType<typeof createSharedUniforms>; day: boolean }) {
  const state = useExperience()
  const sky = useMemo(() => skyMaterial(uniforms), [uniforms])
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const { scene, gl } = useThree()
  const first = useRef(true)
  const clear = useMemo(() => new THREE.Color(), [])

  useFrame(({ clock }, dt) => {
    // The light theme shows the city by day, the dark theme by night; switching fades between them.
    const target = day ? 1 : 0
    const d = first.current ? target : uniforms.uDay.value + (target - uniforms.uDay.value) * (1 - Math.exp(-dt * 3))
    first.current = false
    uniforms.uDay.value = Math.abs(target - d) < 0.001 ? target : d
    const dd = uniforms.uDay.value
    // Night-time lights (windows, street lights, headlights, beacons) follow this value, so they are off by day.
    const n = state.current.phases.night * (1 - dd)
    uniforms.uNight.value = n
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uFogColor.value.copy(duskFog).lerp(nightFog, n).lerp(dayFog, dd)
    uniforms.uFogDensity.value = THREE.MathUtils.lerp(0.0032, 0.0008, dd)
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(uniforms.uFogColor.value)
      scene.fog.density = uniforms.uFogDensity.value
    }
    if (sun.current) {
      sun.current.intensity = THREE.MathUtils.lerp(THREE.MathUtils.lerp(2.2, 0.25, n), 2.6, dd)
      sun.current.color.copy(duskSun).lerp(nightSun, n).lerp(daySun, dd)
      sun.current.position.set(THREE.MathUtils.lerp(-200, 160, dd), THREE.MathUtils.lerp(80, 230, dd), THREE.MathUtils.lerp(-70, 120, dd))
    }
    if (hemi.current) {
      hemi.current.intensity = THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.9, 0.35, n), 1.35, dd)
      hemi.current.color.copy(nightHemi).lerp(dayHemi, dd)
    }
    gl.setClearColor(clear.copy(nightClear).lerp(dayClear, dd))
  })

  return (
    <>
      <fogExp2 attach="fog" args={['#3a2a3e', 0.0032]} />
      <mesh material={sky} scale={900} renderOrder={-1}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
      <hemisphereLight ref={hemi} args={['#8fb3d9', '#1a1410', 0.9]} />
      <directionalLight ref={sun} position={[-200, 80, -70]} intensity={2} />
    </>
  )
}

export function Scene({ day = false }: { day?: boolean }) {
  const state = useExperience()
  const lite = state.current.lite
  const uniforms = useMemo(() => createSharedUniforms(), [])
  const towerUniforms = useMemo<TowerUniforms>(() => ({ uLit: { value: 0 }, uXray: { value: 0 } }), [])

  useFrame(() => {
    const ph = state.current.phases
    towerUniforms.uLit.value = ph.lit
    towerUniforms.uXray.value = ph.xray
    uniforms.uFocus.value = ph.xray
  })

  return (
    <>
      <CameraRig />
      <Atmosphere uniforms={uniforms} day={day} />
      <City uniforms={uniforms} density={lite ? 0.55 : 0.85} />
      <StreetLights uniforms={uniforms} reach={lite ? 0.45 : 0.75} />
      <Traffic uniforms={uniforms} count={lite ? 60 : 180} />
      <Tower uniforms={uniforms} towerUniforms={towerUniforms} />
      <Crane />
      <Systems />
      <Clash />
      {!lite && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur intensity={day ? 0.35 : 0.9} luminanceThreshold={day ? 0.95 : 0.85} luminanceSmoothing={0.2} />
          <Vignette eskil={false} offset={0.2} darkness={day ? 0.3 : 0.75} />
        </EffectComposer>
      )}
    </>
  )
}
