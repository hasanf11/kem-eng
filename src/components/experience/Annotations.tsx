'use client'

import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useTranslations } from 'next-intl'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useExperience } from './store'
import { lampPoints } from './Streets'
import { craneCycle } from './Tower'
import { CRANE, FLOOR_H, FLOORS, TOWER_H, TOWER_W } from './world'

type Key = 'street' | 'crane' | 'floor' | 'glass' | 'building'
const KEYS: Key[] = ['street', 'crane', 'floor', 'glass', 'building']

/** Labels in the scene that name what is happening, so each step reads at a glance. */
export function Annotations() {
  const t = useTranslations('home.experience.labels')
  const state = useExperience()
  const groups = useRef<Partial<Record<Key, THREE.Group | null>>>({})
  const boxes = useRef<Partial<Record<Key, HTMLDivElement | null>>>({})
  const floorText = useRef<HTMLSpanElement>(null)
  const floorNames = useMemo(() => Array.from({ length: FLOORS }, (_, i) => t('floor', { n: i + 1 })), [t])
  // the lamp nearest the street-level view at night
  const lamp = useMemo(() => {
    const pts = lampPoints(0.75)
    let best = pts[0]
    for (const p of pts) if (Math.hypot(p.x - 65.6, p.z - 84) < Math.hypot(best.x - 65.6, best.z - 84)) best = p
    return new THREE.Vector3(best.x + Math.sin(best.yaw) * 2.55, 8.6, best.z + Math.cos(best.yaw) * 2.55)
  }, [])

  const { camera, size } = useThree()
  const ndc = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    const { progress: p, phases } = state.current
    const portrait = size.width < size.height
    const { build, facade, lit } = phases
    const { floorsDone } = craneCycle(build)
    const topY = Math.max(24, Math.min(FLOORS, floorsDone + 1) * FLOOR_H + 12)
    const corner = TOWER_W / 2 + 0.8

    const show: Record<Key, number> = {
      street: p > 0.115 && p < 0.185 ? 1 : 0,
      // on phones the crane top sits under the status card, so the floor label tells the story
      crane: !portrait && build > 0.03 && build < 0.96 && facade < 0.2 ? 1 : 0,
      floor: build > 0.03 && build < 0.999 ? 1 : 0,
      glass: facade > 0.04 && facade < 0.96 ? 1 : 0,
      building: lit > 0.35 ? 1 : 0,
    }
    groups.current.street?.position.copy(lamp)
    groups.current.crane?.position.set(CRANE.x, topY + 2.5, CRANE.z)
    groups.current.floor?.position.set(corner, Math.max(1, floorsDone) * FLOOR_H + 0.4, corner)
    const closed = Math.min(FLOORS, facade * (FLOORS + 4))
    groups.current.glass?.position.set(-corner, Math.max(1, closed) * FLOOR_H, corner)
    groups.current.building?.position.set(corner, TOWER_H * 0.62, corner)
    if (floorText.current) {
      const name = floorNames[Math.max(0, Math.min(FLOORS, floorsDone) - 1)]
      if (floorText.current.textContent !== name) floorText.current.textContent = name
    }
    for (const k of KEYS) {
      const el = boxes.current[k]
      const g = groups.current[k]
      if (!el || !g) continue
      // keep labels clear of the header, the status card and the chapter text
      ndc.copy(g.position).project(camera)
      const x = (ndc.x + 1) / 2
      const y = (1 - ndc.y) / 2
      const clear = ndc.z < 1 && x > 0.1 && x < 0.9 && y > (portrait ? 0.3 : 0.24) && y < (portrait ? 0.62 : 0.68)
      const o = String(clear ? show[k] : 0)
      if (el.style.opacity !== o) el.style.opacity = o
    }
  })

  return (
    <>
      {KEYS.map((k) => (
        <group
          key={k}
          ref={(g) => {
            groups.current[k] = g
          }}
        >
          <Html zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
            <div
              ref={(el) => {
                boxes.current[k] = el
              }}
              className="pointer-events-none flex -translate-x-1/2 -translate-y-full flex-col items-center transition-opacity duration-500"
              style={{ opacity: 0 }}
            >
              <span className="whitespace-nowrap rounded-full border border-teal-bright/50 bg-night/85 px-3 py-1 text-[11px] font-semibold text-white shadow-lg backdrop-blur">
                {k === 'floor' ? <span ref={floorText}>{floorNames[0]}</span> : t(k)}
              </span>
              <span className="h-5 w-px bg-gradient-to-b from-teal-bright to-transparent" />
              <span className="h-1.5 w-1.5 rounded-full bg-teal-bright shadow-[0_0_8px_#1fa3b3]" />
            </div>
          </Html>
        </group>
      ))}
    </>
  )
}
