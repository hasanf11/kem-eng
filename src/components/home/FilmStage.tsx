'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { useAutoPlay } from '@/components/projects/useAutoPlay'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { downloadFilm, filmAddress, savesData } from '@/lib/filmFile'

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

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** One wide frame: the upright film, whole and sharp, beside its story and parts, over a player bar. */
export function FilmStage({ eyebrow, title, text, cta, href }: Props) {
  const t = useTranslations('home.film')
  const p = useTranslations('projects.detail')
  const video = useRef<HTMLVideoElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const [src, setSrc] = useState<string | null>(null)
  const whole = useRef<string | null>(null)
  const jump = useRef<number | null>(null)
  const [time, setTime] = useState(0)
  const [waiting, setWaiting] = useState(false)
  const { playing, toggle, events } = useAutoPlay(video, src)
  const active = CHAPTERS.findLastIndex((c) => time >= c.at)

  // Play the downloaded film. If the visitor gets here before it is complete, start from its normal address.
  useEffect(() => {
    let here = true
    const direct = () => filmAddress().then((a) => here && setSrc((s) => s ?? a))
    if (savesData()) {
      direct()
      return () => {
        here = false
      }
    }
    downloadFilm().then((file) => {
      if (!here) return
      whole.current = file
      if (file) setSrc((s) => s ?? file)
      else direct()
    })
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && direct(), { rootMargin: '25%' })
    if (video.current) near.observe(video.current)
    return () => {
      here = false
      near.disconnect()
    }
  }, [])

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
    setTime(at + 0.05)
    if (whole.current && src !== whole.current) {
      jump.current = at + 0.05
      setSrc(whole.current)
      return
    }
    v.currentTime = at + 0.05
    v.play().catch(() => {})
  }
  const fullScreen = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (v?.requestFullscreen) v.requestFullscreen().catch(() => {})
    else v?.webkitEnterFullscreen?.()
  }
  const round = 'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-white transition hover:border-white/40 hover:bg-white/5'

  return (
    <section aria-labelledby="home-film" data-home-film data-theme="dark" className="bg-night py-16 text-paper lg:pb-14 lg:pt-24">
      <div className="container-kem 2xl:max-w-[104rem]">
        <div className="grid gap-y-6 [--film:clamp(30rem,min(100svh-12.5rem,60vw),58rem)] lg:grid-cols-[calc(var(--film)*0.75)_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] lg:gap-0 lg:overflow-hidden lg:rounded-3xl lg:border lg:border-line lg:bg-ink">
          <div className="lg:col-start-2 lg:row-start-1 lg:px-10 lg:pt-10 xl:px-14 xl:pt-14">
            <p className="eyebrow">{eyebrow}</p>
            <h2 id="home-film" className="heading-lg mt-4 text-white 2xl:text-6xl">
              {title}
            </h2>
            <p className="mt-4 max-w-lg leading-relaxed text-paper/85 2xl:mt-6 2xl:max-w-2xl 2xl:text-xl">{text}</p>
            <ButtonLink href={href} className="mt-6">
              {cta} <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
            </ButtonLink>
          </div>

          {/* On small screens the film and its bar form one card. */}
          <div className="relative overflow-hidden rounded-t-2xl border border-b-0 border-line bg-black lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:min-h-[var(--film)] lg:rounded-none lg:border-0 lg:border-e">
            <video
              ref={video}
              src={src ?? undefined}
              poster={POSTER}
              aria-label={title}
              muted
              loop
              playsInline
              preload={src?.startsWith('blob:') ? 'auto' : 'none'}
              onLoadedMetadata={(e) => {
                if (jump.current === null) return
                e.currentTarget.currentTime = jump.current
                jump.current = null
                e.currentTarget.play().catch(() => {})
              }}
              onTimeUpdate={(e) => {
                if (jump.current === null) setTime(e.currentTarget.currentTime)
              }}
              onWaiting={() => setWaiting(true)}
              onSeeking={() => setWaiting(true)}
              onSeeked={() => setWaiting(false)}
              onPlaying={() => setWaiting(false)}
              onCanPlay={() => setWaiting(false)}
              {...events}
              className="mx-auto aspect-[3/4] max-h-[75svh] w-full object-contain lg:absolute lg:inset-0 lg:h-full lg:max-h-none lg:[&:not(:fullscreen)]:object-cover"
            />
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute left-1/2 top-1/2 -ml-6 -mt-6 h-12 w-12 animate-spin rounded-full border-2 border-white/25 border-t-white transition-opacity',
                waiting ? 'opacity-100 delay-300' : 'opacity-0',
              )}
            />
          </div>

          <div className="-mt-6 flex items-center gap-3 rounded-b-2xl border border-line bg-ink p-3 lg:col-span-2 lg:row-start-3 lg:mt-0 lg:gap-5 lg:rounded-none lg:border-x-0 lg:border-b-0 lg:px-5">
            <button type="button" onClick={toggle} aria-label={p(playing ? 'pauseVideo' : 'playVideo')} className={round}>
              <Icon name={playing ? 'pause' : 'play'} className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline justify-between gap-4 text-sm lg:hidden">
                <span className="truncate font-semibold text-white">{t(`chapters.${CHAPTERS[active].id}`)}</span>
                <span className="shrink-0 font-mono text-xs text-mist" dir="ltr">
                  {clock(time)} / {clock(LENGTH)}
                </span>
              </p>
              {/* The same parts as the list, drawn to length; the list is the one read aloud and reached by keyboard. */}
              <div aria-hidden="true" className="mt-1 flex gap-1 lg:mt-0">
                {CHAPTERS.map((c, i) => {
                  const end = CHAPTERS[i + 1]?.at ?? LENGTH
                  const done = i === active ? Math.min(1, (time - c.at) / (end - c.at)) : i < active ? 1 : 0
                  return (
                    <span key={c.id} onClick={() => goTo(c.at)} className="group min-w-2 cursor-pointer py-2" style={{ flexGrow: end - c.at, flexBasis: 0 }}>
                      <span className="block h-1 overflow-hidden rounded-full bg-white/15 transition group-hover:bg-white/30">
                        <span className="block h-full bg-teal-bright" style={{ width: `${done * 100}%` }} />
                      </span>
                    </span>
                  )
                })}
              </div>
            </div>
            <span className="hidden shrink-0 font-mono text-xs text-mist lg:block" dir="ltr">
              {clock(time)} / {clock(LENGTH)}
            </span>
            <button type="button" onClick={fullScreen} aria-label={t('fullScreen')} className={round}>
              <Icon name="expand" className="h-5 w-5" />
            </button>
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-start-2 lg:self-end lg:px-10 lg:pb-8 lg:pt-8 xl:px-14 xl:pb-12">
            <p className="hidden text-xs font-semibold uppercase tracking-[0.2em] text-mist lg:block rtl:tracking-normal">{t('tour')}</p>
            <ol
              ref={list}
              aria-label={t('tour')}
              className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:mt-3 lg:grid lg:grid-flow-col lg:grid-cols-2 lg:grid-rows-4 lg:gap-x-8 lg:gap-y-0 lg:overflow-visible lg:pb-0"
            >
              {CHAPTERS.map((c, i) => {
                const on = i === active
                return (
                  <li key={c.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => goTo(c.at)}
                      aria-current={on ? 'true' : undefined}
                      className={cn(
                        'flex w-full items-center gap-3 whitespace-nowrap rounded-full border px-4 py-2.5 text-start text-sm transition lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-0 lg:py-3 xl:text-base 2xl:py-4 2xl:text-lg',
                        on ? 'border-teal-bright font-semibold text-white' : 'border-line text-paper/75 hover:text-white',
                      )}
                    >
                      <span className={cn('font-mono text-xs', on ? 'text-teal-bright' : 'text-mist')} dir="ltr">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {t(`chapters.${c.id}`)}
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
