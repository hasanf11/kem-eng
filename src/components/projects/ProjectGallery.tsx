'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Lightbox, type Shot } from './Lightbox'

/** Photo grid with a keyboard-friendly full-screen viewer. */
export function ProjectGallery({ images, title }: { images: Shot[]; title: string }) {
  const t = useTranslations('projects.detail')
  const [open, setOpen] = useState<number | null>(null)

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
      <Lightbox images={images} index={open} title={title} onIndex={setOpen} />
    </>
  )
}
