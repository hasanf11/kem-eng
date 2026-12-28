'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useMemo, useState } from 'react'
import { disciplineByCode, disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Icon } from '@/components/ui/Icon'
import { setConsent, useConsent } from '@/lib/consent'
import { academyTopics, type Reel, reelEmbedUrl, reelPageUrl } from '@/lib/academy/reels'
import { cn } from '@/lib/cn'

export function AcademyLibrary({ reels }: { reels: Reel[] }) {
  const t = useTranslations('academy')
  const locale = useLocale()
  const [discipline, setDiscipline] = useState('')
  const [topic, setTopic] = useState('')
  const [playing, setPlaying] = useState<Reel | null>(null)

  const shown = useMemo(() => reels.filter((r) => (!discipline || r.discipline === discipline) && (!topic || r.topic === topic)), [reels, discipline, topic])
  const usedDisciplines = disciplines.filter((d) => reels.some((r) => r.discipline === d.code))
  const usedTopics = academyTopics.filter((k) => reels.some((r) => r.topic === k))
  const chip = (on: boolean) => cn('rounded-full border px-3.5 py-1.5 text-sm transition pointer-coarse:py-2.5', on ? 'border-teal bg-teal text-on-teal' : 'border-line text-mist hover:border-white/30 hover:text-white')

  return (
    <div>
      <div className="space-y-3" role="group" aria-label={t('filters')}>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!discipline} onClick={() => setDiscipline('')} className={chip(!discipline)}>
            {t('allDisciplines')}
          </button>
          {usedDisciplines.map((d) => (
            <button key={d.code} type="button" aria-pressed={discipline === d.code} onClick={() => setDiscipline(d.code)} className={chip(discipline === d.code)}>
              <span className="me-1.5 inline-block h-2 w-2 rounded-full" style={{ background: d.color }} aria-hidden="true" />
              {tr(d.name, locale)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!topic} onClick={() => setTopic('')} className={chip(!topic)}>
            {t('allTopics')}
          </button>
          {usedTopics.map((k) => (
            <button key={k} type="button" aria-pressed={topic === k} onClick={() => setTopic(k)} className={chip(topic === k)}>
              {t(`topics.${k}`)}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-mist" aria-live="polite">{t('count', { count: shown.length })}</p>

      <h2 className="sr-only">{t('eyebrow')}</h2>
      {shown.length ? (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r) => (
            <li key={r.id}>
              <ReelCard reel={r} onPlay={() => setPlaying(r)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 rounded-2xl border border-line p-8 text-center text-mist">{t('none')}</p>
      )}

      {playing && <Player reel={playing} onClose={() => setPlaying(null)} />}
    </div>
  )
}

function ReelCard({ reel, onPlay }: { reel: Reel; onPlay: () => void }) {
  const t = useTranslations('academy')
  const locale = useLocale()
  const d = disciplineByCode[reel.discipline]
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-ink transition hover:border-white/20">
      <button
        type="button"
        onClick={onPlay}
        disabled={reel.sample}
        aria-label={reel.sample ? t('comingSoon') : t('play', { title: reel.title })}
        data-theme="dark" className="relative block aspect-[4/5] w-full overflow-hidden bg-night text-start disabled:cursor-default"
      >
        {reel.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={reel.cover.url} alt={reel.cover.alt} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="absolute inset-0" style={{ background: `radial-gradient(120% 80% at 30% 20%, ${d?.color ?? '#1fa3b3'}55, transparent 60%), linear-gradient(160deg, #141e2a, #070a0f)` }}>
            <span aria-hidden className="absolute bottom-4 start-4 font-display text-5xl font-bold text-white/10">{reel.discipline}</span>
          </div>
        )}
        <span className="absolute inset-0 grid place-items-center">
          <span className={cn('grid h-14 w-14 place-items-center rounded-full backdrop-blur', reel.sample ? 'bg-white/10 text-white/50' : 'bg-teal/90 text-white transition group-hover:scale-110')}>
            <Icon name="play" className="h-6 w-6" />
          </span>
        </span>
        <span className="absolute top-3 start-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-night/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{d ? tr(d.name, locale) : reel.discipline}</span>
          {reel.sample && <span className="sample-badge bg-night/70">{t('sample')}</span>}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-soft">{t(`topics.${reel.topic}`)}</p>
        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-white">{reel.title}</h3>
        {reel.summary && <p className="mt-2 text-sm text-mist">{reel.summary}</p>}
        {reel.sample ? (
          <p className="mt-auto pt-4 text-xs text-mist">{t('comingSoon')}</p>
        ) : (
          <a href={reelPageUrl(reel)} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-teal-soft hover:text-white">
            <Icon name="instagram" className="h-4 w-4" /> {t('openInstagram')}
          </a>
        )}
      </div>
    </article>
  )
}

/** Instagram's public embed, loaded only when the visitor asks to play and allows media cookies. */
function Player({ reel, onClose }: { reel: Reel; onClose: () => void }) {
  const t = useTranslations('academy')
  const consent = useConsent()
  const allowed = Boolean(consent?.media)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label={reel.title} className="fixed inset-0 z-[70] flex items-center justify-center bg-night/90 p-4 backdrop-blur" onClick={onClose}>
      <div className="relative flex max-h-full w-full max-w-[420px] flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start gap-3">
          <h2 className="flex-1 font-display text-base font-semibold text-white">{reel.title}</h2>
          <button type="button" onClick={onClose} aria-label={t('close')} autoFocus className="rounded-full border border-white/15 p-2 text-white hover:border-teal-bright">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>
        {allowed ? (
          <div className="min-h-0 flex-1 overflow-hidden rounded-2xl bg-[#fff]">
            <iframe
              src={reelEmbedUrl(reel)}
              title={reel.title}
              className="h-[min(720px,calc(100dvh-9rem))] w-full"
              loading="lazy"
              allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-ink p-8 text-center">
            <Icon name="instagram" className="h-8 w-8 text-teal-bright" />
            <p className="text-sm leading-relaxed text-mist">{t('mediaConsent')}</p>
            <button
              type="button"
              className="rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-on-teal hover:bg-teal-bright"
              onClick={() => setConsent({ analytics: consent?.analytics ?? false, media: true })}
            >
              {t('allowPlay')}
            </button>
          </div>
        )}
        <p className="mt-3 text-center text-xs text-mist">
          {allowed && <>{t('embedNote')} </>}
          <a href={reelPageUrl(reel)} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
            {t('openInstagram')}
          </a>
        </p>
      </div>
    </div>
  )
}
