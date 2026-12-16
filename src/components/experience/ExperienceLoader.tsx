'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Monogram } from '@/components/layout/Logo'
import { getLenis } from '@/components/providers/SmoothScroll'
import { cn } from '@/lib/cn'

const FLOORS = 12
const STEPS = ['city', 'tower', 'systems', 'lights'] as const

/**
 * Full-screen loading screen shown while the 3D city downloads and draws its first frame.
 * The page stays at its start and cannot scroll until the scene is ready.
 */
export function ExperienceLoader({ progress, done }: { progress: number; done: boolean }) {
  const t = useTranslations('home.experience.loading')
  const [shown, setShown] = useState(0)
  const [gone, setGone] = useState(false)
  const started = useRef(0)

  // Smooth the number: real progress, a slow start while the scene code itself downloads, 100 when ready.
  useEffect(() => {
    if (!started.current) started.current = performance.now()
    let raf = 0
    const tick = () => {
      const waited = (performance.now() - started.current) / 1000
      const floor = Math.min(18, waited * 6)
      const goal = done ? 100 : Math.min(97, Math.max(floor, progress * 0.97))
      setShown((s) => (Math.abs(goal - s) < 0.3 ? goal : s + (goal - s) * 0.12))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [progress, done])

  // Hold the page still while loading; fade out once the scene is on screen.
  useEffect(() => {
    const root = document.documentElement
    if (!done) {
      getLenis()?.stop()
      root.style.overflow = 'hidden'
      return
    }
    const fade = window.setTimeout(() => {
      getLenis()?.start()
      root.style.overflow = ''
    }, 350)
    const remove = window.setTimeout(() => setGone(true), 1100)
    return () => {
      window.clearTimeout(fade)
      window.clearTimeout(remove)
    }
  }, [done])
  useEffect(
    () => () => {
      getLenis()?.start()
      document.documentElement.style.overflow = ''
    },
    [],
  )

  if (gone) return null
  const pct = Math.round(shown)
  const lit = Math.round((shown / 100) * FLOORS)
  const step = STEPS[Math.min(STEPS.length - 1, Math.floor((shown / 100) * STEPS.length))]
  const finished = done && pct >= 100

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!finished}
      className={cn(
        'fixed inset-0 z-[60] flex items-center justify-center bg-night transition-opacity duration-700',
        finished ? 'pointer-events-none opacity-0' : 'opacity-100',
      )}
    >
      {/* soft city glow behind the tower */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_bottom,rgb(31_163_179/0.18),transparent_65%)]" />
      <div className="relative flex w-64 flex-col items-center text-center">
        <Monogram className="h-10 w-auto" />
        <p className="mt-3 font-display text-[13px] font-bold tracking-[0.32em] text-white" dir="ltr">
          KEM ENGINEERING
        </p>

        {/* a tower rising floor by floor as the scene loads */}
        <div className="mt-10 flex h-36 w-16 flex-col-reverse gap-[3px]" aria-hidden="true">
          {Array.from({ length: FLOORS }, (_, i) => (
            <span
              key={i}
              className={cn(
                'h-full rounded-[2px] border transition-all duration-500',
                i < lit ? 'border-teal-bright/80 bg-teal-bright/70 shadow-[0_0_14px_rgb(45_212_191/0.55)]' : 'border-white/10 bg-white/[0.03]',
              )}
              style={{ marginInline: i >= FLOORS - 2 ? '6px' : undefined }}
            />
          ))}
        </div>
        <div className="mt-1 h-px w-28 bg-white/15" aria-hidden="true" />

        <p className="mt-8 text-sm font-medium text-paper/90">{t(step)}</p>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div className="h-full rounded-full bg-teal-bright" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 font-mono text-xs text-mist" dir="ltr">
          <span className="sr-only">{t('label')} </span>
          {pct}%
        </p>
      </div>
    </div>
  )
}
