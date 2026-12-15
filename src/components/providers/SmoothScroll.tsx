'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect } from 'react'

let instance: Lenis | null = null

/** The active smooth-scroll instance, if any (it is off for reduced motion). */
export function getLenis() {
  return instance
}

/** Scroll to a vertical position, smoothly when possible. */
export function scrollToY(y: number, immediate = false) {
  if (instance) instance.scrollTo(y, { immediate, duration: immediate ? 0 : 1.6 })
  else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' })
}

/** Every page opens at its top: after a link, a reload, or Back and Forward. Links to a section (#name) still go there. */
function useStartAtTop() {
  const pathname = usePathname()
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])
  useLayoutEffect(() => {
    if (window.location.hash) return
    instance?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)
  }, [pathname])
}

export function SmoothScroll() {
  useStartAtTop()
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: false, lerp: 0.09, smoothWheel: true })
    instance = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      instance = null
    }
  }, [])
  return null
}
