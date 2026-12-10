'use client'

import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { CaseStudyScene, type SceneProps } from './CaseStudyScene'

type Props = SceneProps & { dpr: number; camera: [number, number, number]; label: string }

/** The case study model; loaded separately so pages that link here stay light. */
export default function CaseStudyCanvas({ dpr, camera, label, ...scene }: Props) {
  return (
    <Canvas dpr={dpr} camera={{ fov: 40, near: 0.5, far: 3000, position: camera }} gl={{ antialias: true, alpha: false }} aria-label={label} role="img">
      <Suspense fallback={null}>
        <CaseStudyScene {...scene} />
      </Suspense>
    </Canvas>
  )
}
