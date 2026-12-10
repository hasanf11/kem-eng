'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'

/** YouTube or Vimeo links become a privacy-friendly embed; other links play as a video file. */
export function toEmbed(url: string): { kind: 'iframe' | 'file'; src: string } | null {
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

export function ProjectVideo({ url, title }: { url: string; title: string }) {
  const t = useTranslations('projects.detail')
  const [play, setPlay] = useState(false)
  const embed = toEmbed(url)
  if (!embed) return null
  return (
    <div className="relative aspect-video overflow-hidden rounded-[var(--radius-card)] border border-line bg-ink">
      {play ? (
        embed.kind === 'iframe' ? (
          <iframe src={`${embed.src}${embed.src.includes('?') ? '&' : '?'}autoplay=1`} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full" />
        ) : (
          <video src={embed.src} controls autoPlay playsInline className="absolute inset-0 h-full w-full" />
        )
      ) : (
        <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
          <span className="rounded-full bg-teal p-5 text-on-teal transition group-hover:scale-110">
            <Icon name="play" className="h-7 w-7" />
          </span>
          <span className="text-sm text-mist">{t('playVideo')}</span>
        </button>
      )}
    </div>
  )
}
