'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/cn'
import { Lightbox, type Shot } from './Lightbox'

export type ShowcaseItem = {
  slug: string
  name: string
  kind: string
  built: boolean
  /** The project's page; without one, the tile opens the pictures. */
  href?: string
  images: Shot[]
}

/** Selected projects as picture tiles, the first one large. A tile leads to its project page, or opens its pictures when there is none. */
export function ProjectsShowcase({ items }: { items: ShowcaseItem[] }) {
  const t = useTranslations('projects.showcase')
  const [project, setProject] = useState<number | null>(null)
  const [photo, setPhoto] = useState<number | null>(null)
  const current = project === null ? null : items[project]

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[15rem] lg:grid-cols-4">
        {items.map((p, i) => {
          const big = i === 0
          const tile = cn(
            'group relative block w-full overflow-hidden rounded-2xl border border-line bg-night text-start lg:aspect-auto lg:h-full',
            big ? 'aspect-[4/3]' : 'aspect-[4/5] sm:aspect-[4/3]',
          )
          const body = (
            <>
              <Image
                src={p.images[0].url}
                alt={p.images[0].alt}
                fill
                sizes={big ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'}
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              {p.built && <span className="absolute start-2.5 top-2.5 rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white sm:start-3 sm:top-3">{t('built')}</span>}
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 sm:p-5">
                <span>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75 sm:text-[11px] sm:tracking-[0.18em] rtl:tracking-normal">{p.kind}</span>
                  <span className={cn('mt-1 block font-display font-semibold text-white', big ? 'text-2xl sm:text-3xl' : 'text-base leading-snug sm:text-lg')}>{p.name}</span>
                </span>
                <span className={cn('shrink-0 items-center gap-1.5 rounded-full bg-black/45 text-xs text-white/90 backdrop-blur', p.href && !big ? 'p-2' : 'px-2.5 py-1', big ? 'flex' : 'hidden sm:flex')}>
                  {p.href ? big && t('viewProject') : t('photos', { count: p.images.length })}
                  {p.href && <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />}
                </span>
              </span>
            </>
          )
          return (
            <li key={p.slug} className={cn(big && 'col-span-2 lg:row-span-2')}>
              {p.href ? (
                <Link href={p.href} data-theme="dark" className={tile}>
                  {body}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setProject(i)
                    setPhoto(0)
                  }}
                  aria-label={t('open', { name: p.name })}
                  data-theme="dark"
                  className={tile}
                >
                  {body}
                </button>
              )}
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
