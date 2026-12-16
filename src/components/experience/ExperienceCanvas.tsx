'use client'

import { PerformanceMonitor, useProgress } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { type Dispatch, type SetStateAction, Suspense, useEffect, useRef } from 'react'
import { Scene } from './Scene'
import { useExperience } from './store'
import { getPhases } from './timeline'

function ProgressDriver({ target }: { target: { current: number } }) {
  const state = useExperience()
  useFrame((_, dt) => {
    const s = state.current
    s.progress += (target.current - s.progress) * (1 - Math.exp(-dt * 6))
    if (Math.abs(target.current - s.progress) < 0.00005) s.progress = target.current
    s.phases = getPhases(s.progress)
  })
  return null
}

/** Reports how much of the models and textures has downloaded. */
function LoadReporter({ onProgress }: { onProgress: (p: number) => void }) {
  const progress = useProgress((s) => s.progress)
  useEffect(() => onProgress(progress), [progress, onProgress])
  return null
}

/** Tells the page the scene is on screen: a few frames after everything has loaded and compiled. */
function FirstFrames({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => {
    frames.current += 1
    if (frames.current === 3) onReady()
  })
  return null
}

type Props = {
  target: { current: number }
  dpr: number
  setDpr: Dispatch<SetStateAction<number>>
  lite: boolean
  visible: boolean
  onProgress: (p: number) => void
  onReady: () => void
}

/** The homepage 3D city, rendered behind the scroll story. */
export default function ExperienceCanvas({ target, dpr, setDpr, lite, visible, onProgress, onReady }: Props) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={dpr}
      frameloop={visible ? 'always' : 'never'}
      gl={{ antialias: !lite, powerPreference: 'high-performance', alpha: false }}
      camera={{ fov: 42, near: 0.5, far: 2000, position: [190, 140, 230] }}
      onCreated={({ gl }) => gl.setClearColor('#070a0f')}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(0.75, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(lite ? 1.75 : 2, d + 0.25))}
      />
      <LoadReporter onProgress={onProgress} />
      <Suspense fallback={null}>
        <ProgressDriver target={target} />
        <Scene />
        <FirstFrames onReady={onReady} />
      </Suspense>
    </Canvas>
  )
}
