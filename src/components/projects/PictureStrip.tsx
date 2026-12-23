'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { ProjectImage } from '@/content/projects'
import { Icon } from '@/components/ui/Icon'
import { Link } from '@/i18n/navigation'
import { AutoVideo } from './AutoVideo'
import { Lightbox } from './Lightbox'

export type Slide = {
  name: string
  image: ProjectImage
  video?: { src: string; poster: string }
  /** The project's page; without one, the slide opens `images` full screen. */
  href?: string
  images: ProjectImage[]
}

/** Side-scrolling row of whole pictures; each one leads to its project. */
export function PictureStrip({ slides, heading }: { slides: Slide[]; heading: ReactNode }) {
  const t = useTranslations('projects.showcase')
  const list = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const [open, setOpen] = useState<{ slide: number; photo: number } | null>(null)

  useEffect(() => {
    const el = list.current
    if (!el) return
    const update = () => {
      const at = Math.abs(el.scrollLeft)
      setEdge({ start: at < 8, end: at > el.scrollWidth - el.clientWidth - 8 })
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const move = (d: number) => {
    const el = list.current
    if (!el) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: d * el.clientWidth * 0.8 * (document.dir === 'rtl' ? -1 : 1), behavior: calm ? 'auto' : 'smooth' })
  }
  const arrow = 'grid h-12 w-12 place-items-center rounded-full border border-line bg-ink text-white transition hover:border-white/30 disabled:opacity-35'
  const current = open && slides[open.slide]

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>{heading}</div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" className={arrow} onClick={() => move(-1)} disabled={edge.start} aria-label={t('previous')}>
            <Icon name="arrow" className="h-5 w-5 rotate-180 rtl:rotate-0" />
          </button>
          <button type="button" className={arrow} onClick={() => move(1)} disabled={edge.end} aria-label={t('next')}>
            <Icon name="arrow" className="h-5 w-5 rtl:rotate-180" />
          </button>
        </div>
      </div>
      <ul ref={list} className="relative mt-8 flex snap-x gap-4 overflow-x-auto pb-4 [--h:15rem] [scrollbar-width:thin] sm:[--h:24rem]">
        {slides.map((s, i) => {
          const ratio = s.video ? 9 / 16 : s.image.width && s.image.height ? s.image.width / s.image.height : 4 / 3
          const frame = 'relative block h-[var(--h)] w-full overflow-hidden rounded-2xl border border-line'
          const picture = <Image src={s.image.url} alt={s.image.alt} fill sizes="(min-width: 640px) 44rem, 85vw" className="object-cover transition duration-700 group-hover:scale-105" />
          const caption = (
            <span className="mt-3 block">
              <span className="block truncate font-display text-base font-semibold text-white sm:text-lg">{s.name}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-sm text-teal-soft group-hover:underline">
                {s.href ? t('viewProject') : t('viewPictures', { count: s.images.length })}
                {s.href && <Icon name="arrow" className="h-4 w-4 shrink-0 rtl:rotate-180" />}
              </span>
            </span>
          )
          return (
            <li key={s.video?.src ?? s.image.url} className="shrink-0 snap-start" style={{ width: `min(calc(var(--h) * ${ratio.toFixed(4)}), 85vw)` }}>
              {s.href ? (
                <>
                  {s.video && <AutoVideo src={s.video.src} poster={s.video.poster} title={s.name} className="h-[var(--h)] rounded-2xl border border-line" />}
                  <Link href={s.href} className="group block">
                    {!s.video && <span className={frame}>{picture}</span>}
                    {caption}
                  </Link>
                </>
              ) : (
                <button type="button" onClick={() => setOpen({ slide: i, photo: 0 })} className="group block w-full text-start">
                  <span className={frame}>{picture}</span>
                  {caption}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {current && <Lightbox images={current.images} index={open.photo} title={current.name} onIndex={(n) => setOpen(n === null ? null : { ...open, photo: n })} />}
    </>
  )
}
