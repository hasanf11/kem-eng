'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { getLenis } from '@/components/providers/SmoothScroll'
import { LoadingScreen } from '@/components/ui/LoadingScreen'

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
  const step = STEPS[Math.min(STEPS.length - 1, Math.floor((shown / 100) * STEPS.length))]
  const finished = done && pct >= 100

  return <LoadingScreen pct={pct} text={t(step)} label={t('label')} finished={finished} />
}
