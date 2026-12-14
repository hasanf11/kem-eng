'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Lightbox, type Shot } from './Lightbox'

export type ShowcaseItem = {
  slug: string
  name: string
  kind: string
  built: boolean
  images: Shot[]
}

/**
 * KEM's project pictures as tiles; a tap opens that project's pictures full screen.
 * "feature" makes the first tile large (home page), "grid" shows even cards (projects page).
 */
export function ProjectsShowcase({ items, layout }: { items: ShowcaseItem[]; layout: 'feature' | 'grid' }) {
  const t = useTranslations('projects.showcase')
  const [project, setProject] = useState<number | null>(null)
  const [photo, setPhoto] = useState<number | null>(null)
  const current = project === null ? null : items[project]

  return (
    <>
      <ul className={cn('grid gap-3 sm:gap-4', layout === 'feature' ? 'grid-cols-2 lg:auto-rows-[15rem] lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3')}>
        {items.map((p, i) => {
          const big = layout === 'feature' && i === 0
          return (
            <li key={p.slug} className={cn(big && 'col-span-2 lg:row-span-2', layout === 'feature' && !big && 'col-span-2 sm:col-span-1')}>
              <button
                type="button"
                onClick={() => {
                  setProject(i)
                  setPhoto(0)
                }}
                aria-label={t('open', { name: p.name })}
                data-theme="dark"
                className={cn(
                  'group relative block w-full overflow-hidden rounded-2xl border border-line bg-night text-start',
                  big ? 'aspect-[4/3] lg:aspect-auto lg:h-full' : layout === 'feature' ? 'aspect-[4/3] lg:aspect-auto lg:h-full' : 'aspect-[4/3]',
                )}
              >
                <Image
                  src={p.images[0].url}
                  alt={p.images[0].alt}
                  fill
                  sizes={big ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'}
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                {p.built && <span className="absolute start-3 top-3 rounded-full bg-emerald-500/90 px-2.5 py-1 text-[11px] font-semibold text-white">{t('built')}</span>}
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <span>
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75 rtl:tracking-normal">{p.kind}</span>
                    <span className={cn('mt-1 block font-display font-semibold text-white', big ? 'text-2xl sm:text-3xl' : 'text-lg')}>{p.name}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-black/45 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur">{t('photos', { count: p.images.length })}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {current && (
        <Lightbox
          images={current.images}
          index={photo}
          title={current.name}
          onIndex={(i) => {
            setPhoto(i)
            if (i === null) setProject(null)
          }}
        />
      )}
    </>
  )
}
