'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect } from 'react'
import { Icon } from '@/components/ui/Icon'

export type Shot = { url: string; alt: string }

/** Full-screen photo viewer: arrows and Escape on the keyboard, swipe-free buttons on touch. */
export function Lightbox({ images, index, title, onIndex }: { images: Shot[]; index: number | null; title: string; onIndex: (i: number | null) => void }) {
  const t = useTranslations('projects.detail')
  const step = useCallback((d: number) => index !== null && onIndex((index + d + images.length) % images.length), [index, images.length, onIndex])

  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onIndex(null)
      if (e.key === 'ArrowRight') step(document.dir === 'rtl' ? -1 : 1)
      if (e.key === 'ArrowLeft') step(document.dir === 'rtl' ? 1 : -1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, step, onIndex])

  if (index === null || !images[index]) return null
  return (
    <div role="dialog" aria-modal="true" aria-label={title} data-theme="dark" className="fixed inset-0 z-[80] flex items-center justify-center bg-night/95 p-4 backdrop-blur" onClick={() => onIndex(null)}>
      <div className="relative h-[80vh] w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <Image src={images[index].url} alt={images[index].alt || title} fill sizes="100vw" className="object-contain" />
      </div>
      <p className="absolute start-4 top-5 max-w-[70%] truncate font-display text-lg font-semibold text-white">{title}</p>
      <button type="button" onClick={() => onIndex(null)} className="absolute end-4 top-4 rounded-full border border-line bg-ink p-3 text-white" aria-label={t('closeImage')}>
        <Icon name="x" className="h-5 w-5" />
      </button>
      {images.length > 1 && (
        <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-4 text-sm text-mist" onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => step(-1)} className="rounded-full border border-line bg-ink px-4 py-2 text-white" aria-label={t('previousImage')}>
            <Icon name="arrow" className="h-4 w-4 rotate-180 rtl:rotate-0" />
          </button>
          <span dir="ltr">
            {index + 1} / {images.length}
          </span>
          <button type="button" onClick={() => step(1)} className="rounded-full border border-line bg-ink px-4 py-2 text-white" aria-label={t('nextImage')}>
            <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      )}
    </div>
  )
}
