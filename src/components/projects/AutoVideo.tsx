'use client'

import { useTranslations } from 'next-intl'
import { type CSSProperties, useRef } from 'react'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { useAutoPlay } from './useAutoPlay'

/** Site video that starts by itself, without sound, while it is in view. */
export function AutoVideo({ src, poster, title, controls, className, style }: { src: string; poster?: string | null; title: string; controls?: boolean; className?: string; style?: CSSProperties }) {
  const t = useTranslations('projects.detail')
  const ref = useRef<HTMLVideoElement>(null)
  const { playing, toggle, events } = useAutoPlay(ref)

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
        {...events}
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
