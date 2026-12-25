'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { useAutoPlay } from '@/components/projects/useAutoPlay'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

const FILM = '/projects/kama/tour.mp4'
const FILM_SMALL = '/projects/kama/tour-small.mp4'
const POSTER = '/projects/kama/film-poster.webp'
const LENGTH = 335

/** Parts of the film and the second each one starts at. */
const CHAPTERS = [
  { id: 'building', at: 0 },
  { id: 'lobby', at: 66.8 },
  { id: 'showroom', at: 99.1 },
  { id: 'offices', at: 133.6 },
  { id: 'apartments', at: 179.8 },
  { id: 'parking', at: 235.7 },
  { id: 'restaurant', at: 264.4 },
  { id: 'pool', at: 306.8 },
] as const

type Props = { eyebrow: string; title: string; text: string; cta: string; href: string }

/**
 * Full-width stage for an upright film: the whole picture stays visible in the middle,
 * and its own colours, softly blurred, fill the rest of the screen.
 */
export function FilmStage({ eyebrow, title, text, cta, href }: Props) {
  const t = useTranslations('home.film')
  const p = useTranslations('projects.detail')
  const video = useRef<HTMLVideoElement>(null)
  const glow = useRef<HTMLCanvasElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const [src, setSrc] = useState<string>()
  const [time, setTime] = useState(0)
  const { playing, toggle, events } = useAutoPlay(video)
  const active = CHAPTERS.findLastIndex((c) => time >= c.at)

  useEffect(() => setSrc(matchMedia('(max-width: 767px)').matches ? FILM_SMALL : FILM), [])

  // Paint a tiny copy of the picture behind the film; the blur hides its size.
  useEffect(() => {
    if (!playing) return
    const paint = () => {
      const v = video.current
      const ctx = glow.current?.getContext('2d')
      if (v && ctx && v.readyState >= 2) ctx.drawImage(v, 0, v.videoHeight * 0.2, v.videoWidth, v.videoHeight * 0.6, 0, 0, 48, 27)
    }
    const id = window.setInterval(paint, 120)
    return () => window.clearInterval(id)
  }, [playing])

  // On phones the parts scroll sideways: keep the current one in view without moving the page.
  useEffect(() => {
    const el = list.current
    const item = el?.children[active] as HTMLElement | undefined
    if (!el || !item || el.scrollWidth <= el.clientWidth) return
    const shift = item.getBoundingClientRect().left + item.offsetWidth / 2 - (el.getBoundingClientRect().left + el.clientWidth / 2)
    el.scrollBy({ left: shift, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [active])

  const goTo = (at: number) => {
    const v = video.current
    if (!v) return
    v.currentTime = at + 0.05
    setTime(at + 0.05)
    v.play().catch(() => {})
  }
  const fullScreen = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (v?.requestFullscreen) v.requestFullscreen().catch(() => {})
    else v?.webkitEnterFullscreen?.()
  }
  const round = 'grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80'

  return (
    <section aria-labelledby="home-film" data-theme="dark" className="relative isolate overflow-hidden bg-night text-paper">
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -inset-16 bg-cover bg-center opacity-60 blur-3xl" style={{ backgroundImage: `url(${POSTER})` }} />
        <canvas ref={glow} width={48} height={27} className="absolute -inset-16 h-[calc(100%+8rem)] w-[calc(100%+8rem)] opacity-90 blur-3xl" />
        <div className="absolute inset-0 bg-night/55 lg:bg-transparent lg:bg-[linear-gradient(to_right,rgb(7_10_15/0.88),rgb(7_10_15/0.6)_28%,transparent_42%,transparent_58%,rgb(7_10_15/0.6)_72%,rgb(7_10_15/0.88))]" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-night to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-night to-transparent" />
      </div>

      <div className="container-kem grid 2xl:max-w-[104rem] items-center gap-8 py-20 lg:h-[clamp(38rem,56vw,min(96svh,64rem))] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-10 lg:py-0 xl:gap-14">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="home-film" className="heading-lg mt-4 text-white lg:text-[clamp(2rem,3vw,3.25rem)]">
            {title}
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-paper/90">{text}</p>
          <ButtonLink href={href} className="mt-7">
            {cta} <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
          </ButtonLink>
        </div>

        <div className="relative mx-auto aspect-[3/4] w-full max-w-lg lg:h-[clamp(38rem,56vw,min(96svh,64rem))] lg:w-auto lg:max-w-none">
          <video
            ref={video}
            src={src}
            poster={POSTER}
            aria-label={title}
            muted
            loop
            playsInline
            preload="none"
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            {...events}
            className="h-full w-full rounded-2xl object-cover lg:rounded-none lg:[&:not(:fullscreen)]:[mask-image:linear-gradient(to_right,transparent,black_9%,black_91%,transparent)] [&:fullscreen]:object-contain"
          />
          <div className="absolute right-4 top-4 flex gap-2 lg:bottom-8 lg:right-[12%] lg:top-auto">
            <button type="button" onClick={toggle} aria-label={p(playing ? 'pauseVideo' : 'playVideo')} className={round}>
              <Icon name={playing ? 'pause' : 'play'} className="h-5 w-5" />
            </button>
            <button type="button" onClick={fullScreen} aria-label={t('fullScreen')} className={round}>
              <Icon name="expand" className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-w-0">
          <p className="hidden text-xs font-semibold uppercase tracking-[0.2em] text-mist lg:block rtl:tracking-normal">{t('tour')}</p>
          <ol ref={list} aria-label={t('tour')} className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] lg:mt-4 lg:block lg:overflow-visible lg:pb-0">
            {CHAPTERS.map((c, i) => {
              const on = i === active
              const end = CHAPTERS[i + 1]?.at ?? LENGTH
              const done = on ? Math.min(1, (time - c.at) / (end - c.at)) : i < active ? 1 : 0
              return (
                <li key={c.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => goTo(c.at)}
                    aria-current={on ? 'true' : undefined}
                    className={cn(
                      'relative flex w-full items-center gap-4 overflow-hidden whitespace-nowrap rounded-full bg-black/40 px-4 py-2.5 text-start text-sm transition lg:rounded-none lg:bg-transparent lg:px-0 lg:py-3.5 lg:text-base',
                      on ? 'font-semibold text-white' : 'text-paper/75 hover:text-white',
                    )}
                  >
                    <span className={cn('font-mono text-xs', on ? 'text-teal-bright' : 'text-mist')} dir="ltr">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {t(`chapters.${c.id}`)}
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/15 lg:h-px" aria-hidden="true">
                      <span className="block h-full bg-teal-bright" style={{ width: `${done * 100}%` }} />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
