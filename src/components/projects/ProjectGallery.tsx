'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { ProjectImage } from '@/content/projects'
import { cn } from '@/lib/cn'
import { Lightbox } from './Lightbox'

type Item = { img: ProjectImage; i: number; ratio: number }

const sum = (row: Item[]) => row.reduce((s, x) => s + x.ratio, 0)

/** Splits the pictures, in order, into rows of similar total width. `target` is the wanted width of a row divided by its height. */
function toRows(items: Item[], target: number): Item[][] {
  const count = Math.min(items.length, Math.max(1, Math.round(sum(items) / target)))
  // best[k][n]: the split of the first n pictures into k rows with the smallest widest row.
  const best: { cost: number; rows: Item[][] }[][] = [[{ cost: 0, rows: [] }]]
  for (let k = 1; k <= count; k++) {
    best[k] = []
    for (let n = k; n <= items.length; n++) {
      for (let from = k - 1; from < n; from++) {
        const before = best[k - 1][from]
        if (!before) continue
        const row = items.slice(from, n)
        const cost = Math.max(before.cost, sum(row))
        if (!best[k][n] || cost < best[k][n].cost) best[k][n] = { cost, rows: [...before.rows, row] }
      }
    }
  }
  return best[count][items.length].rows
}

/** Photo rows that show every picture whole, with a keyboard-friendly full-screen viewer. */
export function ProjectGallery({ images, title, narrow }: { images: ProjectImage[]; title: string; narrow?: boolean }) {
  const t = useTranslations('projects.detail')
  const [open, setOpen] = useState<number | null>(null)
  const items = images.map((img, i) => ({ img, i, ratio: img.width && img.height ? img.width / img.height : 4 / 3 }))

  const layout = (target: number, className: string) => (
    <div className={cn('gap-3', className)}>
      {toRows(items, target).map((row) => (
        <ul key={row[0].i} className="flex gap-3" style={{ maxWidth: `${Math.round(sum(row) * 36)}rem` }}>
          {row.map(({ img, i, ratio }) => (
            <li key={img.url} className="min-w-0" style={{ flex: `${ratio} 1 0%` }}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group relative block w-full overflow-hidden rounded-xl border border-line"
                style={{ aspectRatio: ratio }}
                aria-label={t('openImage', { n: i + 1 })}
              >
                <Image src={img.url} alt={img.alt || title} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </button>
            </li>
          ))}
        </ul>
      ))}
    </div>
  )

  return (
    <>
      {layout(2, 'grid sm:hidden')}
      {layout(narrow ? 2.6 : 3.8, 'hidden sm:grid')}
      <Lightbox images={images} index={open} title={title} onIndex={setOpen} />
    </>
  )
}
