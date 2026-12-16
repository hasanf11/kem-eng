'use client'

import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Noise, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { Annotations } from './Annotations'
import { City } from './City'
import { createSharedUniforms, skyMaterial } from './materials'
import { useExperience } from './store'
import { StreetLights } from './StreetLights'
import { Streets } from './Streets'
import { sampleCamera } from './timeline'
import { Clash } from './Clash'
import { Systems } from './Systems'
import { Crane, Tower, type TowerUniforms } from './Tower'
import { Traffic } from './Traffic'

const duskFog = new THREE.Color('#3a2a3e')
const nightFog = new THREE.Color('#0a1119')
const duskSun = new THREE.Color('#ff9a5c')
const nightSun = new THREE.Color('#5b7ea8')
const nightHemi = new THREE.Color('#8fb3d9')

function CameraRig() {
  const state = useExperience()
  const { camera, pointer, size } = useThree()
  const look = useRef(new THREE.Vector3())
  const desired = useMemo(() => ({ pos: new THREE.Vector3(), target: new THREE.Vector3() }), [])
  const first = useRef(true)

  useFrame((_, dt) => {
    const { pos, target } = sampleCamera(state.current.progress)
    const portrait = size.width < size.height
    // phones step back to fit the tall frame, a little less in the X-ray so the systems stay large
    const pull = portrait ? 1.45 - 0.3 * state.current.phases.xray : 1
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

/** Night environment rendered in Blender; lights the metal, stone and glass. */
export const ENV_MAP = '/experience/night.hdr'

function Atmosphere({ uniforms }: { uniforms: ReturnType<typeof createSharedUniforms> }) {
  const state = useExperience()
  const env = useLoader(HDRLoader, ENV_MAP)
  const { scene: envScene } = useThree()
  useEffect(() => {
    env.mapping = THREE.EquirectangularReflectionMapping
    env.minFilter = THREE.LinearFilter
    env.magFilter = THREE.LinearFilter
    env.needsUpdate = true
    envScene.environment = env
    uniforms.uEnv.value = env
    return () => {
      envScene.environment = null
    }
  }, [env, envScene, uniforms])
  const sky = useMemo(() => skyMaterial(uniforms), [uniforms])
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const { scene } = useThree()

  useFrame(({ clock }) => {
    // Night-time lights (windows, street lights, headlights, beacons) follow this value as dusk turns to night.
    const n = state.current.phases.night
    // during the X-ray the city steps back into the dark so the building services stand out
    const back = 1 - 0.65 * state.current.phases.xray
    uniforms.uNight.value = n
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uFogColor.value.copy(duskFog).lerp(nightFog, n)
    uniforms.uFogDensity.value = 0.0032
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(uniforms.uFogColor.value)
      scene.fog.density = uniforms.uFogDensity.value
    }
    if (sun.current) {
      sun.current.intensity = THREE.MathUtils.lerp(2.4, 0.45, n) * back
      sun.current.color.copy(duskSun).lerp(nightSun, n)
    }
    scene.environmentIntensity = THREE.MathUtils.lerp(1.0, 0.78, n) * back
    if (hemi.current) {
      hemi.current.intensity = THREE.MathUtils.lerp(1.0, 0.62, n) * back
      hemi.current.color.copy(nightHemi)
    }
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

export function Scene() {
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
      <Atmosphere uniforms={uniforms} />
      <Streets uniforms={uniforms} reach={lite ? 0.5 : 0.7} />
      <City uniforms={uniforms} density={lite ? 0.7 : 0.85} />
      <StreetLights uniforms={uniforms} reach={lite ? 0.55 : 0.75} />
      <Traffic uniforms={uniforms} count={lite ? 110 : 180} />
      <Tower uniforms={uniforms} towerUniforms={towerUniforms} />
      <Crane />
      <Systems />
      <Clash />
      <Annotations />
      {/* Phones get the same glow, colour grading and vignette, with a cheaper edge smoothing. */}
      {lite ? (
        <EffectComposer multisampling={0}>
          <SMAA />
          <Bloom mipmapBlur intensity={1.05} luminanceThreshold={0.8} luminanceSmoothing={0.25} radius={0.7} levels={6} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette eskil={false} offset={0.22} darkness={0.55} />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur intensity={1.05} luminanceThreshold={0.8} luminanceSmoothing={0.25} radius={0.75} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette eskil={false} offset={0.22} darkness={0.55} />
          <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.1} />
        </EffectComposer>
      )}
    </>
  )
}
