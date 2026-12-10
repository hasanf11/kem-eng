'use client'

import { PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { type Dispatch, type SetStateAction, Suspense } from 'react'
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

type Props = {
  target: { current: number }
  dpr: number
  setDpr: Dispatch<SetStateAction<number>>
  lite: boolean
  visible: boolean
  day: boolean
}

/** The homepage 3D city, rendered behind the scroll story. */
export default function ExperienceCanvas({ target, dpr, setDpr, lite, visible, day }: Props) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={dpr}
      frameloop={visible ? 'always' : 'never'}
      gl={{ antialias: !lite, powerPreference: 'high-performance', alpha: false }}
      camera={{ fov: 42, near: 0.5, far: 2000, position: [190, 140, 230] }}
      onCreated={({ gl }) => gl.setClearColor(day ? '#cfe0ec' : '#070a0f')}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(0.75, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(lite ? 1.25 : 1.75, d + 0.25))}
      />
      <Suspense fallback={null}>
        <ProgressDriver target={target} />
        <Scene day={day} />
      </Suspense>
    </Canvas>
  )
}
