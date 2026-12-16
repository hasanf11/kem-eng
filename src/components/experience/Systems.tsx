'use client'

import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from 'next-intl'
import { disciplines, type DisciplineCode, systemByCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { useExperience } from './store'
import { activeDiscipline, CLASH_FLOOR, disciplineReveal } from './timeline'
import { FLOOR_H, FLOORS, TOWER_H, TOWER_W } from './world'

type Box = { p: [number, number, number]; s: [number, number, number] }
type Dot = { p: [number, number, number]; r: number }
type Part = { boxes: Box[]; dots: Dot[] }

const H = TOWER_H
const ceil = (i: number) => (i + 1) * FLOOR_H - 0.55
const EDGE = TOWER_W / 2 - 0.4

/** Simplified MEP equipment for each discipline, in tower coordinates. */
function buildParts(step: number): Record<DisciplineCode, Part> {
  const floors = Array.from({ length: FLOORS }, (_, i) => i).filter((i) => i % step === 0)
  const p: Record<DisciplineCode, Part> = {
    HV: { boxes: [], dots: [] },
    PL: { boxes: [], dots: [] },
    FF: { boxes: [], dots: [] },
    EL: { boxes: [], dots: [] },
    LC: { boxes: [], dots: [] },
    BM: { boxes: [], dots: [] },
    SP: { boxes: [], dots: [] },
    ES: { boxes: [], dots: [] },
  }

  // HVAC: duct ring on every floor, supply riser, roof chillers and AHUs
  for (const i of floors) {
    const y = ceil(i)
    p.HV.boxes.push({ p: [0, y, 5], s: [10.6, 0.38, 0.6] }, { p: [0, y, -5], s: [10.6, 0.38, 0.6] })
    p.HV.boxes.push({ p: [5, y, 0], s: [0.6, 0.38, 9.4] }, { p: [-5, y, 0], s: [0.6, 0.38, 9.4] })
    p.HV.boxes.push({ p: [6.6, y, 2.5], s: [2.4, 0.3, 0.45] }, { p: [-6.6, y, -2.5], s: [2.4, 0.3, 0.45] })
  }
  p.HV.boxes.push({ p: [3.6, H / 2, 3.6], s: [0.7, H, 0.7] })
  for (const x of [-4.5, 0, 4.5]) {
    p.HV.boxes.push({ p: [x, H + 1.3, -3], s: [3.2, 2.2, 5] })
    p.HV.dots.push({ p: [x, H + 2.5, -4.2], r: 0.6 }, { p: [x, H + 2.5, -1.8], r: 0.6 })
  }

  // Plumbing: risers, branch pipes, roof tanks and booster pumps
  for (const x of [-3.6]) for (const z of [3.6, -3.6]) p.PL.boxes.push({ p: [x, H / 2, z], s: [0.32, H, 0.32] })
  for (const i of floors) p.PL.boxes.push({ p: [-5.8, i * FLOOR_H + 0.4, 3.6], s: [4.4, 0.18, 0.18] })
  for (const [x, z] of [[5, 4.6], [5, 1.4], [2, 4.6]] as const) p.PL.boxes.push({ p: [x, H + 1.5, z], s: [2.6, 3, 2.6] })
  for (const x of [-11, -9.6, -8.2]) p.PL.dots.push({ p: [x, 0.8, -10], r: 0.55 })

  // Firefighting: sprinkler mains and heads, standpipe, fire pump set
  for (const i of floors) {
    const y = ceil(i) - 0.35
    p.FF.boxes.push({ p: [0, y, 3], s: [14, 0.14, 0.14] }, { p: [0, y, -3], s: [14, 0.14, 0.14] })
    for (const x of [-6, -3, 3, 6]) for (const z of [-6, -3, 3, 6]) p.FF.dots.push({ p: [x, y - 0.15, z], r: 0.16 })
  }
  p.FF.boxes.push({ p: [3.6, H / 2, -3.6], s: [0.38, H, 0.38] })
  p.FF.boxes.push({ p: [-10, 0.9, -6.5], s: [4, 1.4, 2.2] })

  // Electrical: tray riser, floor trays, generators, transformer, roof PV
  p.EL.boxes.push({ p: [0, H / 2, -3.4], s: [1.3, H, 0.25] })
  for (const i of floors) p.EL.boxes.push({ p: [0, ceil(i) - 0.1, -6.3], s: [13, 0.12, 0.6] })
  p.EL.boxes.push({ p: [-10.5, 1.3, 7.5], s: [5, 2.2, 2.4] }, { p: [-10.5, 1.3, 4], s: [5, 2.2, 2.4] })
  p.EL.boxes.push({ p: [10.5, 1.2, 9], s: [3, 2, 3] })
  for (const x of [-5.5, -2.5, 0.5, 3.5]) p.EL.boxes.push({ p: [x, H + 0.6, 5.6], s: [2.6, 0.1, 1.8] })

  // Low current: CCTV at corners, data riser, detectors
  for (let i = 0; i < FLOORS; i += 3)
    for (const x of [-EDGE, EDGE]) for (const z of [-EDGE, EDGE]) p.LC.dots.push({ p: [x, i * FLOOR_H + 2.8, z], r: 0.42 })
  for (const [x, z] of [[-14, -14], [14, -14], [-14, 14], [14, 14]] as const) p.LC.dots.push({ p: [x, 3, z], r: 0.5 })
  p.LC.boxes.push({ p: [2.2, H / 2, -3.4], s: [0.22, H, 0.22] })
  for (const i of floors) for (const [x, z] of [[0, 6.6], [0, -6.6], [6.6, 0], [-6.6, 0]] as const) p.LC.dots.push({ p: [x, ceil(i) + 0.3, z], r: 0.2 })

  // BMS: controller on every floor and the backbone
  p.BM.boxes.push({ p: [2.7, H / 2, 3.2], s: [0.12, H, 0.12] })
  for (let i = 0; i < FLOORS; i++) p.BM.dots.push({ p: [2.7, i * FLOOR_H + 1.6, 3.2], r: 0.3 })
  p.BM.dots.push({ p: [0, H + 4, 0], r: 0.45 })

  // Special systems: lift shafts and LPG tank
  for (const x of [-1.3, 1.3]) {
    for (const dx of [-0.9, 0.9]) for (const dz of [-0.9, 0.9]) p.SP.boxes.push({ p: [x + dx, (H + 3) / 2, dz], s: [0.1, H + 3, 0.1] })
  }
  p.SP.dots.push({ p: [11, 1.2, -11], r: 1.2 })

  // Engineering services: BIM model outline, floor by floor
  for (let i = 0; i <= FLOORS; i += step) {
    const y = i * FLOOR_H + 0.2
    const w = TOWER_W + 0.9
    p.ES.boxes.push({ p: [0, y, w / 2], s: [w, 0.06, 0.06] }, { p: [0, y, -w / 2], s: [w, 0.06, 0.06] })
    p.ES.boxes.push({ p: [w / 2, y, 0], s: [0.06, 0.06, w] }, { p: [-w / 2, y, 0], s: [0.06, 0.06, w] })
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) p.ES.boxes.push({ p: [x * (TOWER_W + 0.9) / 2, H / 2, z * (TOWER_W + 0.9) / 2], s: [0.06, H, 0.06] })

  // thicker than life so each route reads clearly from a distance
  for (const part of Object.values(p)) {
    for (const b of part.boxes) b.s = b.s.map((v) => (v < 0.7 ? v * 1.6 : v)) as Box['s']
    for (const d of part.dots) d.r *= 1.25
  }
  return p
}

/** Shared clock for the flow along every system. */
const flowTime = { value: 0 }

/**
 * Glowing material whose light runs along the routes (air, water, power and data
 * moving through the building), in the discipline's colour.
 */
function flowMaterial(speed: number) {
  const m = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uFlowTime = flowTime
    shader.vertexShader = 'varying vec3 vFlowPos;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 flowWorld = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        flowWorld = instanceMatrix * flowWorld;
      #endif
      vFlowPos = (modelMatrix * flowWorld).xyz;`,
    )
    shader.fragmentShader = 'uniform float uFlowTime;\nvarying vec3 vFlowPos;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      float flow = fract((vFlowPos.y + 0.6 * (vFlowPos.x + vFlowPos.z)) / 4.0 - uFlowTime * ${speed.toFixed(2)});
      diffuseColor.rgb *= 0.65 + 1.1 * smoothstep(0.75, 1.0, flow);`,
    )
  }
  return m
}

/** Floating label anchors: one real KEM system code per discipline. */
const LABELS: { code: DisciplineCode; system: string; at: [number, number, number] }[] = [
  { code: 'HV', system: 'HV-02', at: [-4.5, H + 3.4, -3] },
  { code: 'PL', system: 'PL-09', at: [4, H + 3.6, 4] },
  { code: 'FF', system: 'FF-01', at: [6, ceil(12), 6] },
  { code: 'EL', system: 'EL-03', at: [-10.5, 3.2, 5.8] },
  { code: 'LC', system: 'LC-03', at: [EDGE, 18 * FLOOR_H + 2.8, EDGE] },
  { code: 'BM', system: 'BM-01', at: [2.7, 8 * FLOOR_H + 1.6, 3.2] },
  { code: 'SP', system: 'SP-04', at: [0, 15 * FLOOR_H, 0] },
  { code: 'ES', system: 'ES-02', at: [-(TOWER_W + 0.9) / 2, H * 0.62, (TOWER_W + 0.9) / 2] },
]

/** How lit a discipline is, given the overall reveal (0-1 across all 8). */
function DisciplineMesh({ index, part }: { index: number; part: Part }) {
  const state = useExperience()
  const boxes = useRef<THREE.InstancedMesh>(null)
  const dots = useRef<THREE.InstancedMesh>(null)
  const boxMat = useMemo(() => flowMaterial(0.35 + (index % 3) * 0.1), [index])
  const dotMat = useMemo(() => flowMaterial(0.25), [])
  const color = useMemo(() => new THREE.Color(disciplines[index].color), [index])
  const last = useRef(-1)
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3() }), [])

  useFrame(() => {
    const { xray, reveal, clash } = state.current.phases
    const r = disciplineReveal(index, reveal) * xray
    // during BIM coordination only the clash floor stays in view
    const focus = clash > 0.001
    const key = Math.round(r * 200) + (focus ? 1000 : 0)
    if (key !== last.current) {
      last.current = key
      const cut = -2 + r * (H + 10)
      const { m, q, v, s } = tmp
      const bandLo = (CLASH_FLOOR + 0.35) * FLOOR_H
      const bandHi = (CLASH_FLOOR + 1.05) * FLOOR_H
      const inBand = (lo: number, hi: number) => !focus || (hi > bandLo && lo < bandHi && hi - lo < 4)
      part.boxes.forEach((b, i) => {
        const bottom = b.p[1] - b.s[1] / 2
        const visible = bottom < cut && inBand(bottom, bottom + b.s[1])
        // tall risers grow with the sweep instead of popping in
        const hgt = visible ? Math.min(b.s[1], cut - bottom) : 0
        m.compose(v.set(b.p[0], bottom + hgt / 2, b.p[2]), q, visible ? s.set(b.s[0], Math.max(hgt, 0.001), b.s[2]) : s.set(0, 0, 0))
        boxes.current?.setMatrixAt(i, m)
      })
      part.dots.forEach((d, i) => {
        const visible = d.p[1] < cut && inBand(d.p[1] - d.r, d.p[1] + d.r)
        m.compose(v.set(...d.p), q, visible ? s.setScalar(d.r) : s.setScalar(0))
        dots.current?.setMatrixAt(i, m)
      })
      if (boxes.current) boxes.current.instanceMatrix.needsUpdate = true
      if (dots.current) dots.current.instanceMatrix.needsUpdate = true
    }
    // While a new system is being introduced, the ones shown before it step back.
    const active = activeDiscipline(reveal)
    const behind = active >= 0 && index < active
    // the systems already shown step well back so the one in close-up stands out
    const glow = (0.25 + (index === 0 ? 1.4 : 2.1) * r) * (focus ? 0.8 : 1) * (behind ? 0.4 : 1)
    const fade = Math.min(1, xray * 1.2) * (behind ? 0.16 : 1)
    boxMat.color.copy(color).multiplyScalar(glow)
    dotMat.color.copy(color).multiplyScalar(glow * 1.3)
    boxMat.opacity = fade
    dotMat.opacity = fade
  })

  return (
    <group>
      {part.boxes.length > 0 && (
        <instancedMesh ref={boxes} args={[undefined, boxMat, part.boxes.length]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
        </instancedMesh>
      )}
      {part.dots.length > 0 && (
        <instancedMesh ref={dots} args={[undefined, dotMat, part.dots.length]} frustumCulled={false}>
          <sphereGeometry args={[1, 10, 8]} />
        </instancedMesh>
      )}
    </group>
  )
}

/** Glass cab with a bright frame, a lit ceiling and a soft glow inside. */
function cabMaterial(k: { value: number }) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uK: k, uColor: { value: new THREE.Color('#f472b6') } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uK;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        vec2 e = min(vUv, 1.0 - vUv);
        float edge = 1.0 - smoothstep(0.025, 0.06, min(e.x, e.y));
        // light from the ceiling panel, fading toward the floor
        float ceiling = smoothstep(-0.2, 1.4, vPos.y);
        // glass panels softly lit from inside, a bright frame around each one
        vec3 col = uColor * (0.25 + 0.6 * ceiling) + (uColor * 2.2 + vec3(0.8, 0.6, 0.7)) * edge;
        float alpha = clamp(0.22 + 0.3 * ceiling + edge, 0.0, 1.0);
        gl_FragColor = vec4(col * uK, alpha * min(uK * 2.0, 1.0));
      }
    `,
  })
}

/** Light spilling up and down the shaft around each moving cab. */
function shaftGlowMaterial(k: { value: number }) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    side: THREE.DoubleSide,
    uniforms: { uK: k, uColor: { value: new THREE.Color('#ec4899') } },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vN;
      void main() {
        vPos = position;
        vN = normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uK;
      uniform vec3 uColor;
      varying vec3 vPos;
      varying vec3 vN;
      void main() {
        // soft in every direction: fades up and down the shaft and toward each wall's edges
        float fall = exp(-abs(vPos.y) * 0.7);
        float across = (abs(vN.z) > 0.5 ? vPos.x : vPos.z) / 1.1;
        float soft = 1.0 - smoothstep(0.2, 1.0, abs(across));
        if (abs(vN.y) > 0.5) discard;
        gl_FragColor = vec4(uColor * fall * soft * 0.4 * uK, 1.0);
      }
    `,
  })
}

function Lifts() {
  const state = useExperience()
  const cars = useRef<THREE.Group>(null)
  const k = useMemo(() => ({ value: 0 }), [])
  const cab = useMemo(() => cabMaterial(k), [k])
  const glow = useMemo(() => shaftGlowMaterial(k), [k])
  const lamp = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fff1f7', toneMapped: false }), [])
  useFrame(({ clock }) => {
    const { xray, reveal, clash } = state.current.phases
    const r = disciplineReveal(6, reveal) * xray
    if (!cars.current) return
    cars.current.visible = r > 0.01 && clash < 0.001
    cars.current.children.forEach((c, i) => {
      // smooth travel with a short stop at the ends, like a real lift
      const t = (Math.sin(clock.elapsedTime * 0.3 + i * 2.1) + 1) / 2
      const ease = t * t * (3 - 2 * t)
      c.position.y = 1.6 + ease * (H - 3.4)
    })
    const active = activeDiscipline(reveal)
    k.value = (0.35 + 1.1 * r) * (active > 6 ? 0.6 : 1)
    lamp.color.setRGB(1, 0.94, 0.97).multiplyScalar(1 + 2.5 * r)
  })
  return (
    <group ref={cars}>
      {[-1.3, 1.3].map((x) => (
        <group key={x} position={[x, 2, 0]}>
          <mesh material={cab} renderOrder={4}>
            <boxGeometry args={[1.7, 2.6, 1.7]} />
          </mesh>
          {/* ceiling light panel */}
          <mesh position={[0, 1.22, 0]} material={lamp}>
            <boxGeometry args={[1.2, 0.08, 1.2]} />
          </mesh>
          <mesh material={glow} renderOrder={3}>
            <boxGeometry args={[2.2, 12, 2.2]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Labels() {
  const state = useExperience()
  const locale = useLocale()
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const { xray, reveal, clash } = state.current.phases
    LABELS.forEach((l, i) => {
      const el = refs.current[i]
      if (!el) return
      const idx = disciplines.findIndex((d) => d.code === l.code)
      const r = disciplineReveal(idx, reveal)
      const active = activeDiscipline(reveal)
      // One label at a time: the system being introduced (all of them once every system is shown).
      // keep clear of the cards at the top of the screen (taller on phones)
      const sy = (1 - v.set(...l.at).project(camera).y) / 2
      const clear = sy > (size.width < size.height ? 0.36 : 0.16) && sy < 0.9
      const show = xray > 0.6 && r > 0.6 && clash < 0.05 && (active === -1 || active === idx) && clear
      el.style.opacity = show ? '1' : '0'
      el.style.transform = show ? 'translateY(0)' : 'translateY(6px)'
    })
  })
  return (
    <>
      {LABELS.map((l, i) => {
        const color = disciplines.find((d) => d.code === l.code)!.color
        return (
          <Html key={l.system} position={l.at} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <div
              ref={(el) => {
                refs.current[i] = el
              }}
              className="pointer-events-none whitespace-nowrap transition-all duration-500"
              style={{ opacity: 0 }}
              dir="ltr"
            >
              <div className="flex -translate-x-1/2 -translate-y-full items-center gap-2 rounded-full border bg-night/80 py-1 ps-1 pe-3 text-[11px] font-medium text-white shadow-lg backdrop-blur" style={{ borderColor: `${color}80` }}>
                <span className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold text-on-color" style={{ background: color }}>
                  {l.system}
                </span>
                {tr(systemByCode[l.system].name, locale)}
              </div>
              <div className="h-4 w-px -translate-y-full" style={{ background: color }} />
            </div>
          </Html>
        )
      })}
    </>
  )
}

/** X-ray of the building services: each discipline lights up in its colour. */
export function Systems() {
  const state = useExperience()
  const lite = state.current.lite
  const parts = useMemo(() => buildParts(lite ? 2 : 1), [lite])
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    flowTime.value = clock.elapsedTime
    if (group.current) group.current.visible = state.current.phases.xray > 0.001
  })
  return (
    <group ref={group}>
      {disciplines.map((d, i) => (
        <DisciplineMesh key={d.code} index={i} part={parts[d.code]} />
      ))}
      <Lifts />
      <Labels />
    </group>
  )
}
