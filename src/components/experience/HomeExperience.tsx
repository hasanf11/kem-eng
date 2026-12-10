'use client'

import { PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale, useTranslations } from 'next-intl'
import { type ReactNode, Suspense, useEffect, useRef, useState } from 'react'
import { scrollToY } from '@/components/providers/SmoothScroll'
import { cn } from '@/lib/cn'
import { CLASH_FLOOR } from './Clash'
import { Scene } from './Scene'
import { disciplineReveal } from './Systems'
import { disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { type ExperienceState, ExperienceContext, useExperience } from './store'
import { activeChapter, type ChapterId, chapters, getPhases, SCROLL_LENGTH_VH } from './timeline'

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

function supportsWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

type Props = {
  /** Static hero shown when 3D is not available. */
  fallback: ReactNode
  /** Final call to action shown over the last chapter. */
  finale: ReactNode
}

export function HomeExperience({ fallback, finale }: Props) {
  const t = useTranslations('home.experience')
  const locale = useLocale()
  const section = useRef<HTMLElement>(null)
  const target = useRef(0)
  const [chapter, setChapter] = useState<ChapterId>('dusk')
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState<'pending' | 'webgl' | 'none'>('pending')
  const [lite, setLite] = useState(false)
  const [visible, setVisible] = useState(true)
  const [dpr, setDpr] = useState(1.5)
  const stateRef = useRef<ExperienceState>({ progress: 0, phases: getPhases(0), lite: false })

  useEffect(() => {
    const ok = supportsWebGL()
    const isLite =
      window.matchMedia('(max-width: 767px)').matches ||
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory! <= 4 ||
      navigator.hardwareConcurrency <= 2
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    stateRef.current.lite = isLite
    setLite(isLite)
    setDpr(isLite ? 1 : Math.min(window.devicePixelRatio, 1.75))
    setReady(ok && !reduced ? 'webgl' : 'none')
  }, [])

  // Stop rendering while the sequence is off screen.
  useEffect(() => {
    if (ready !== 'webgl' || !section.current) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '100px' })
    io.observe(section.current)
    return () => io.disconnect()
  }, [ready])

  useEffect(() => {
    if (ready !== 'webgl' || !section.current) return
    gsap.registerPlugin(ScrollTrigger)
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        target.current = self.progress
        setProgress(self.progress)
        setChapter(activeChapter(self.progress))
      },
    })
    return () => st.kill()
  }, [ready, lite])

  const goTo = (id: ChapterId | 'skip') => {
    const el = section.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    if (id === 'skip') return scrollToY(top + el.offsetHeight + 1)
    const c = chapters.find((ch) => ch.id === id)!
    scrollToY(top + span * (c.start + 0.02 + (c.end - c.start) * 0.35))
  }

  const phases = getPhases(progress)

  if (ready === 'none') return <>{fallback}</>

  return (
    <section ref={section} aria-label={t('label')} className="relative" style={{ height: `${lite ? SCROLL_LENGTH_VH * 0.75 : SCROLL_LENGTH_VH}vh` }}>
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        <ExperienceContext.Provider value={stateRef}>
          {ready === 'webgl' && (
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
                onIncline={() => setDpr((d) => Math.min(lite ? 1.25 : 1.75, d + 0.25))}
              />
              <Suspense fallback={null}>
                <ProgressDriver target={target} />
                <Scene />
              </Suspense>
            </Canvas>
          )}
        </ExperienceContext.Provider>

        {/* legibility gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-night/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-night via-night/50 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 start-0 w-full max-w-3xl bg-gradient-to-r from-night/60 to-transparent rtl:bg-gradient-to-l" />

        {/* chapter text */}
        <div className="pointer-events-none absolute inset-0 flex items-end pb-28 sm:pb-24">
          <div className="container-kem">
            {chapters.map((c) => (
              <div
                key={c.id}
                aria-hidden={chapter !== c.id}
                className={cn(
                  'absolute bottom-28 max-w-2xl transition-all duration-700 sm:bottom-24',
                  chapter === c.id ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
                  c.id === 'final' && 'pointer-events-auto',
                )}
              >
                <p className="eyebrow">{t(`chapters.${c.id}.eyebrow`)}</p>
                {c.id === 'dusk' ? (
                  <h1 className="heading-xl mt-4 text-gradient">{t(`chapters.${c.id}.title`)}</h1>
                ) : (
                  <h2 className="heading-lg mt-4 text-white">{t(`chapters.${c.id}.title`)}</h2>
                )}
                <p className="lead mt-4 max-w-xl text-paper/80">{t(`chapters.${c.id}.lead`)}</p>
                {c.id === 'final' && <div className="mt-8">{finale}</div>}
              </div>
            ))}
          </div>
        </div>

        {/* X-ray legend */}
        <div
          aria-hidden={chapter !== 'xray'}
          className={cn(
            'pointer-events-none absolute end-4 top-24 z-10 hidden w-56 rounded-2xl border border-white/10 bg-night/70 p-4 backdrop-blur-md transition-all duration-700 sm:end-20 sm:top-28 sm:block',
            chapter === 'xray' ? 'opacity-100' : 'translate-y-3 opacity-0',
          )}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist">{t('legend')}</p>
          <ul className="mt-3 space-y-1.5">
            {disciplines.map((d, i) => {
              const on = disciplineReveal(i, phases.reveal) > 0.5
              return (
                <li key={d.code} className={cn('flex items-center gap-2 text-xs transition-opacity duration-500', on ? 'opacity-100' : 'opacity-30')}>
                  <span className="h-2 w-2 rounded-full" style={{ background: d.color, boxShadow: on ? `0 0 10px ${d.color}` : undefined }} />
                  <span className="w-6 font-mono text-[10px] font-bold" style={{ color: d.color }} dir="ltr">
                    {d.code}
                  </span>
                  <span className="text-paper/90">{tr(d.name, locale)}</span>
                </li>
              )
            })}
          </ul>
        </div>

        <ul
          aria-hidden="true"
          className={cn('pointer-events-none absolute inset-x-4 top-28 z-10 flex flex-wrap justify-center gap-1.5 transition-opacity duration-700 sm:hidden', chapter === 'xray' ? 'opacity-100' : 'opacity-0')}
        >
          {disciplines.map((d, i) => (
            <li
              key={d.code}
              className={cn('rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition-opacity', disciplineReveal(i, phases.reveal) > 0.5 ? 'opacity-100' : 'opacity-30')}
              style={{ color: d.color, borderColor: `${d.color}66` }}
              dir="ltr"
            >
              {d.code}
            </li>
          ))}
        </ul>

        {/* BIM clash panel */}
        <div
          aria-hidden={chapter !== 'clash'}
          className={cn(
            'pointer-events-none absolute inset-x-4 top-28 z-10 rounded-2xl sm:inset-x-auto sm:w-72 border border-white/10 bg-night/75 p-4 backdrop-blur-md transition-all duration-700 sm:end-20 sm:top-28',
            chapter === 'clash' ? 'opacity-100' : 'translate-y-3 opacity-0',
          )}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mist">{t('clashPanel.title', { floor: CLASH_FLOOR + 1 })}</p>
          <ul className="mt-3 space-y-2">
            {(['PL', 'FF', 'EL'] as const).map((code, i) => {
              const status = phases.clash < 0.45 + i * 0.05 ? 'detected' : phases.clash < 0.7 + i * 0.03 ? 'rerouting' : 'resolved'
              return (
                <li key={code} className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-paper/90">{t(`clashPanel.items.${code}`)}</span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      status === 'detected' && 'bg-red-500/20 text-red-300',
                      status === 'rerouting' && 'bg-amber-400/20 text-amber-200',
                      status === 'resolved' && 'bg-emerald-500/20 text-emerald-300',
                    )}
                  >
                    {t(`clashPanel.${status}`)}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className={cn('mt-3 border-t border-white/10 pt-3 text-xs font-semibold', phases.clash >= 0.76 ? 'text-emerald-300' : 'text-red-300')}>
            {phases.clash >= 0.76 ? t('clashPanel.summaryDone') : t('clashPanel.summaryOpen', { count: 3 })}
          </p>
        </div>

        {/* chapter navigation */}
        <nav aria-label={t('chapterNav')} className="absolute end-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-3 sm:flex">
          {chapters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => goTo(c.id)}
              aria-current={chapter === c.id ? 'step' : undefined}
              className="group flex items-center justify-end gap-3"
            >
              <span className={cn('text-xs font-medium transition-opacity', chapter === c.id ? 'text-white opacity-100' : 'text-mist opacity-0 group-hover:opacity-100')}>
                {t(`chapters.${c.id}.short`)}
              </span>
              <span className={cn('flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-semibold transition-all', chapter === c.id ? 'border-teal-bright bg-teal text-white' : 'border-white/20 text-mist group-hover:border-white/50')}>
                {String(i + 1).padStart(2, '0')}
              </span>
            </button>
          ))}
        </nav>

        {/* mobile chapter chips */}
        <nav aria-label={t('chapterNav')} className="absolute inset-x-0 top-20 z-10 flex justify-center gap-1.5 sm:hidden">
          {chapters.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => goTo(c.id)}
              aria-label={t(`chapters.${c.id}.short`)}
              aria-current={chapter === c.id ? 'step' : undefined}
              className={cn('h-1.5 rounded-full transition-all', chapter === c.id ? 'w-8 bg-teal-bright' : 'w-4 bg-white/25')}
            />
          ))}
        </nav>

        {/* progress and skip */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          {/* Leaves room for the assistant button in the corner when it is shown. */}
          <div className="container-kem flex items-center justify-between gap-4 pb-6 [[data-assistant]_&]:pe-36 sm:[[data-assistant]_&]:pe-40">
            <div className="h-px flex-1 bg-white/10">
              <div className="h-px bg-teal-bright transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
            </div>
            <button type="button" onClick={() => goTo('skip')} className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-mist transition hover:border-teal-bright hover:text-white">
              {t('skip')}
            </button>
          </div>
        </div>

        {progress < 0.01 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-20 hidden justify-center sm:flex">
            <span className="flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-mist">
              {t('scroll')}
              <span className="h-8 w-px animate-pulse-glow bg-gradient-to-b from-teal-bright to-transparent" />
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
