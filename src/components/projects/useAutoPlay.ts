import { type RefObject, useEffect, useRef, useState } from 'react'

/**
 * Starts a silent video when it comes into view and pauses it when it leaves.
 * Once the visitor pauses it, it stays paused. It never starts alone for visitors who ask for less motion or less data.
 * Pass the address when it is only known later, or can change.
 */
export function useAutoPlay(ref: RefObject<HTMLVideoElement | null>, src: string | null = '') {
  const stopped = useRef(false)
  const leaving = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v || src === null) return
    v.muted = true
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) stopped.current = true
    const seen = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        if (entry.intersectionRatio >= 0.35) {
          if (!stopped.current) v.play().catch(() => {})
        } else if (!entry.isIntersecting && !v.paused) {
          leaving.current = true
          v.pause()
        }
      },
      { threshold: [0, 0.35] },
    )
    seen.observe(v)
    return () => seen.disconnect()
  }, [ref, src])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  const events = {
    onPlay: () => {
      stopped.current = false
      setPlaying(true)
    },
    onPause: () => {
      if (!leaving.current) stopped.current = true
      leaving.current = false
      setPlaying(false)
    },
  }
  return { playing, toggle, events }
}
