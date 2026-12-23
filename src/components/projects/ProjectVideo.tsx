'use client'

import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { AutoVideo } from './AutoVideo'

/** YouTube or Vimeo links become a privacy-friendly embed that loads on request; other links play as a video file. */
export function toEmbed(url: string): { kind: 'iframe' | 'file'; src: string } | null {
  // Videos stored with the site.
  if (/^\/(?!\/)/.test(url)) return { kind: 'file', src: url }
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}` }
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') ?? u.pathname.split('/').filter(Boolean).pop()
      return id ? { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` } : null
    }
    if (host === 'vimeo.com') return { kind: 'iframe', src: `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean)[0]}?dnt=1` }
    if (u.protocol === 'https:') return { kind: 'file', src: url }
  } catch {}
  return null
}

export function ProjectVideo({ url, title, poster, portrait }: { url: string; title: string; poster?: string | null; portrait?: boolean }) {
  const t = useTranslations('projects.detail')
  const [play, setPlay] = useState(false)
  const embed = toEmbed(url)
  if (!embed) return null
  const frame = `${portrait ? 'aspect-[9/16] w-full max-w-sm' : 'aspect-video'} rounded-[var(--radius-card)] border border-line`
  if (embed.kind === 'file') return <AutoVideo src={embed.src} poster={poster} title={title} controls className={frame} />
  return (
    <div className={`relative overflow-hidden bg-ink ${frame}`}>
      {play ? (
        <iframe src={`${embed.src}${embed.src.includes('?') ? '&' : '?'}autoplay=1`} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full" />
      ) : (
        <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
          {poster && (
            <>
              <Image src={poster} alt="" fill sizes="24rem" className="object-cover" />
              <span className="absolute inset-0 bg-black/40" />
            </>
          )}
          <span className="relative rounded-full bg-teal p-5 text-on-teal transition group-hover:scale-110">
            <Icon name="play" className="h-7 w-7" />
          </span>
          <span className={`relative text-sm ${poster ? 'text-white' : 'text-mist'}`}>{t('playVideo')}</span>
        </button>
      )}
    </div>
  )
}
