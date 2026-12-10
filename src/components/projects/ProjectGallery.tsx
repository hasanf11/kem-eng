'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useState } from 'react'
import { Icon } from '@/components/ui/Icon'

type Shot = { url: string; alt: string }

/** Photo grid with a keyboard-friendly full-screen viewer. */
export function ProjectGallery({ images, title }: { images: Shot[]; title: string }) {
  const t = useTranslations('projects.detail')
  const [open, setOpen] = useState<number | null>(null)
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') step(document.dir === 'rtl' ? -1 : 1)
      if (e.key === 'ArrowLeft') step(document.dir === 'rtl' ? 1 : -1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, step])

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {images.map((img, i) => (
          <li key={img.url} className={i === 0 ? 'col-span-2 row-span-2' : ''}>
            <button type="button" onClick={() => setOpen(i)} className="group relative block aspect-[4/3] h-full w-full overflow-hidden rounded-xl border border-line" aria-label={t('openImage', { n: i + 1 })}>
              <Image src={img.url} alt={img.alt || title} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[80] flex items-center justify-center bg-night/95 p-4 backdrop-blur" onClick={() => setOpen(null)}>
          <div className="relative h-[80vh] w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <Image src={images[open].url} alt={images[open].alt || title} fill sizes="100vw" className="object-contain" />
          </div>
          <button type="button" onClick={() => setOpen(null)} className="absolute end-4 top-4 rounded-full border border-line bg-ink p-3 text-white" aria-label={t('closeImage')}>
            <Icon name="x" className="h-5 w-5" />
          </button>
          {images.length > 1 && (
            <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-4 text-sm text-mist" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => step(-1)} className="rounded-full border border-line bg-ink px-4 py-2 text-white" aria-label={t('previousImage')}>
                <Icon name="arrow" className="h-4 w-4 rotate-180 rtl:rotate-0" />
              </button>
              <span dir="ltr">
                {open + 1} / {images.length}
              </span>
              <button type="button" onClick={() => step(1)} className="rounded-full border border-line bg-ink px-4 py-2 text-white" aria-label={t('nextImage')}>
                <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  )
}
