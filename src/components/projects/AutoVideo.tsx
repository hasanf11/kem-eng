'use client'

import { useTranslations } from 'next-intl'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

/**
 * Site video that starts by itself, without sound, when it comes into view and pauses when it leaves.
 * Once the visitor pauses it, it stays paused. It never starts alone for visitors who ask for less motion or less data.
 */
export function AutoVideo({ src, poster, title, controls, className, style }: { src: string; poster?: string | null; title: string; controls?: boolean; className?: string; style?: CSSProperties }) {
  const t = useTranslations('projects.detail')
  const ref = useRef<HTMLVideoElement>(null)
  const stopped = useRef(false)
  const leaving = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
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
  }, [])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  return (
    <div className={cn('relative overflow-hidden bg-night', className)} style={style}>
      <video
        ref={ref}
        src={src}
        poster={poster ?? undefined}
        aria-label={title}
        muted
        loop
        playsInline
        preload="none"
        controls={controls}
        className="absolute inset-0 h-full w-full object-cover"
        onPlay={() => {
          stopped.current = false
          setPlaying(true)
        }}
        onPause={() => {
          if (!leaving.current) stopped.current = true
          leaving.current = false
          setPlaying(false)
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={t(playing ? 'pauseVideo' : 'playVideo')}
        className="absolute end-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80"
      >
        <Icon name={playing ? 'pause' : 'play'} className="h-5 w-5" />
      </button>
    </div>
  )
}
