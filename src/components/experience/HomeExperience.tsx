'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocale, useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { scrollToY } from '@/components/providers/SmoothScroll'
import { cn } from '@/lib/cn'
import { downloadFilm, savesData } from '@/lib/filmFile'
import { disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { ExperienceLoader } from './ExperienceLoader'
import { type ExperienceState, ExperienceContext } from './store'
import { FLOORS } from './world'
import { activeChapter, activeDiscipline, CLASH_FLOOR, type ChapterId, chapters, disciplineReveal, getPhases, SCROLL_LENGTH_VH, scrollFromStory, storyFromScroll } from './timeline'

/** The 3D scene loads separately, so pages that only link here do not download it. */
const ExperienceCanvas = dynamic(() => import('./ExperienceCanvas'), { ssr: false })

function supportsWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

type Props = {
  /** Static hero shown when 3D is not available. */
  fallback: ReactNode
  /** Final call to action shown over the last chapter. */
  finale: ReactNode
}

export function HomeExperience({ fallback, finale }: Props) {
  const t = useTranslations('home.experience')
  const locale = useLocale()
  const section = useRef<HTMLElement>(null)
  const target = useRef(0)
  const [chapter, setChapter] = useState<ChapterId>('dusk')
  const [progress, setProgress] = useState(0)
  const [scrolled, setScrolled] = useState(0)
  const [ready, setReady] = useState<'pending' | 'webgl' | 'none'>('pending')
  const [lite, setLite] = useState(false)
  const [visible, setVisible] = useState(true)
  const [dpr, setDpr] = useState(1.5)
  const [loadPct, setLoadPct] = useState(0)
  const [cityReady, setCityReady] = useState(false)
  const [filmPart, setFilmPart] = useState(0)
  const [filmReady, setFilmReady] = useState(false)
  const [stalled, setStalled] = useState(false)
  const onReady = useCallback(() => setCityReady(true), [])
  const loaded = stalled || (cityReady && filmReady)
  // never keep the page waiting: show it anyway if loading stalls
  useEffect(() => {
    const id = window.setTimeout(() => setStalled(true), 40000)
    return () => window.clearTimeout(id)
  }, [])
  // The film further down is downloaded whole here, so every part of it opens at once.
  useEffect(() => {
    if (!document.querySelector('[data-home-film]') || savesData()) return setFilmReady(true)
    let here = true
    downloadFilm((p) => here && setFilmPart(p)).then(() => here && setFilmReady(true))
    return () => {
      here = false
    }
  }, [])
  // Once the city is on screen, load the page's pictures ahead of the scroll.
  useEffect(() => {
    if (!loaded) return
    document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]').forEach((img) => {
      if (img.getClientRects().length > 0) img.loading = 'eager'
    })
  }, [loaded])
  const stateRef = useRef<ExperienceState>({ progress: 0, phases: getPhases(0), lite: false })

  useEffect(() => {
    const ok = supportsWebGL()
    const isLite =
      window.matchMedia('(max-width: 767px)').matches ||
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory! <= 4 ||
      navigator.hardwareConcurrency <= 2
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    stateRef.current.lite = isLite
    setLite(isLite)
    // Phones render sharp too; the performance monitor steps down if a device struggles.
    setDpr(Math.min(window.devicePixelRatio, isLite ? 1.5 : 1.75))
    setReady(ok && !reduced ? 'webgl' : 'none')
  }, [])

  // Stop rendering while the sequence is off screen.
  useEffect(() => {
    if (ready !== 'webgl' || !section.current) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '100px' })
    io.observe(section.current)
    return () => io.disconnect()
  }, [ready])

  useEffect(() => {
    if (ready !== 'webgl' || !section.current) return
    gsap.registerPlugin(ScrollTrigger)
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const story = storyFromScroll(self.progress)
        target.current = story
        setProgress(story)
        setScrolled(self.progress)
        setChapter(activeChapter(story))
      },
    })
    return () => st.kill()
  }, [ready, lite])

  const goTo = (id: ChapterId | 'skip') => {
    const el = section.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    if (id === 'skip') return scrollToY(top + el.offsetHeight + 1)
    const c = chapters.find((ch) => ch.id === id)!
    scrollToY(top + span * scrollFromStory(c.start + 0.02 + (c.end - c.start) * 0.35))
  }

  const phases = getPhases(progress)

  if (ready === 'none') return <>{fallback}</>

  return (
    <section ref={section} aria-label={t('label')} data-theme="dark" className="relative bg-night text-paper" style={{ height: `${lite ? SCROLL_LENGTH_VH * 0.75 : SCROLL_LENGTH_VH}vh` }}>
      <ExperienceLoader progress={filmReady ? loadPct : Math.min(99, Math.round(loadPct * 0.5 + filmPart * 50))} done={loaded} />
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        <ExperienceContext.Provider value={stateRef}>
          {ready === 'webgl' && <ExperienceCanvas target={target} dpr={dpr} setDpr={setDpr} lite={lite} visible={visible} onProgress={setLoadPct} onReady={onReady} />}
        </ExperienceContext.Provider>

        {/* legibility gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-night/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-night via-night/50 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 start-0 w-full max-w-3xl bg-gradient-to-r from-night/60 to-transparent rtl:bg-gradient-to-l" />

        {/* chapter text */}
        <div className="pointer-events-none absolute inset-0 flex items-end pb-28 sm:pb-24">
          <div className="container-kem">
            {chapters.map((c) => {
              return (
                <div
                  key={c.id}
                  aria-hidden={chapter !== c.id}
                  className={cn(
                    'absolute inset-x-5 bottom-20 max-w-2xl transition-all duration-700 sm:inset-x-auto sm:bottom-24 short:bottom-16 short:max-w-[55vw]',
                    chapter === c.id ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
                    c.id === 'final' && 'pointer-events-auto min-[2000px]:max-w-lg',
                  )}
                >
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-paper/70 max-sm:mb-1.5 max-sm:text-[11px]">
                    <span className="rounded-full bg-teal px-2 py-0.5 font-mono text-on-teal">{String(chapters.indexOf(c) + 1).padStart(2, '0')}</span>
                    {t('step', { n: chapters.indexOf(c) + 1, total: chapters.length })} · {t(`chapters.${c.id}.short`)}
                  </p>
                  <p className="eyebrow max-sm:text-[11px]">{t(`chapters.${c.id}.eyebrow`)}</p>
                  {c.id === 'dusk' ? (
                    <h1 className="heading-xl mt-2 text-white max-sm:text-3xl sm:mt-4 short:mt-1.5! short:text-3xl!">{t(`chapters.${c.id}.title`)}</h1>
                  ) : (
                    <h2 className="heading-lg mt-2 text-white max-sm:text-2xl sm:mt-4 short:mt-1.5! short:text-2xl!">{t(`chapters.${c.id}.title`)}</h2>
                  )}
                  <p
                    className={cn(
                      'lead mt-2 max-w-xl max-sm:line-clamp-3 max-sm:text-sm sm:mt-4 short:mt-1.5! short:line-clamp-3 short:text-sm!',
                      // On phones the system and clash cards already explain these steps, so the long line is left out to keep the building in view.
                      (c.id === 'xray' || c.id === 'clash') && 'max-sm:hidden',
                      'text-paper/80',
                    )}
                  >{t(`chapters.${c.id}.lead`)}</p>
                  {c.id === 'final' && <div className="mt-4 sm:mt-8 short:mt-3!">{finale}</div>}
                </div>
              )
            })}
          </div>
        </div>

        {/* what is happening right now, with a live count */}
        {(() => {
          const built = Math.min(FLOORS, Math.floor(phases.build * FLOORS))
          const closed = Math.min(FLOORS, Math.max(0, Math.floor(phases.facade * (FLOORS + 4))))
          const live: Record<ChapterId, { text: string; value?: number }> = {
            dusk: { text: t('live.dusk') },
            night: { text: t('live.night', { pct: Math.round(phases.night * 100) }), value: phases.night },
            build: { text: t('live.build', { n: built, total: FLOORS }), value: built / FLOORS },
            facade: { text: t('live.facade', { n: closed, total: FLOORS }), value: closed / FLOORS },
            xray: (() => {
              const shown = disciplines.filter((_, i) => disciplineReveal(i, phases.reveal) > 0.05).length
              return { text: t('live.xray', { n: shown, total: disciplines.length }), value: shown / disciplines.length }
            })(),
            clash: { text: t('live.clash', { floor: CLASH_FLOOR + 1 }) },
            final: { text: t('live.final'), value: 1 },
          }
          const now = live[chapter]
          return (
            <div
              aria-live="polite"
              className={cn(
                'pointer-events-none absolute inset-x-0 top-[6.75rem] z-10 sm:top-28 short:hidden',
                // the system and clash cards take this place on phones
                (chapter === 'xray' || chapter === 'clash') && 'max-sm:hidden',
              )}
            >
              <div className="container-kem flex justify-center sm:justify-start">
                <div className="w-64 rounded-2xl border border-white/10 bg-night/75 px-3.5 py-2.5 backdrop-blur-md sm:w-72">
                  <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-bright" />
                    {t('live.title')}
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">{now.text}</p>
                  {now.value !== undefined && (
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-teal-bright transition-[width] duration-300" style={{ width: `${Math.round(now.value * 100)}%` }} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })()}

        {/* X-ray: the system being introduced, in plain words */}
        <div
          aria-live="polite"
          aria-hidden={chapter !== 'xray'}
          className={cn(
            'pointer-events-none absolute inset-x-4 top-24 z-10 rounded-2xl border border-white/10 bg-night/85 p-3 shadow-[0_10px_40px_-18px_rgb(0_0_0/0.5)] backdrop-blur-md transition-all duration-700 sm:inset-x-auto sm:end-20 sm:top-28 sm:w-80 sm:p-5 short:end-4! short:top-20! short:w-72! short:p-3!',
            chapter === 'xray' ? 'opacity-100' : 'translate-y-3 opacity-0',
          )}
        >
          {(() => {
            const active = activeDiscipline(phases.reveal)
            const d = active >= 0 ? disciplines[active] : null
            // before the first system: what the X-ray does; after the last: all of them together
            const intro = phases.reveal <= 0
            return (
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">
                  {d ? t('systemStep', { n: active + 1, total: disciplines.length }) : t('legend')}
                </p>
                <div key={d?.code ?? (intro ? 'intro' : 'all')} className="animate-fade-up">
                  <p className="mt-1.5 flex items-center gap-2.5 font-display text-base font-semibold leading-snug text-white sm:mt-2 sm:text-lg">
                    {d && <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: d.color, boxShadow: `0 0 12px ${d.color}` }} />}
                    {d ? t(`systems.${d.code}.title`) : intro ? t('introTitle') : t('allTitle')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-paper/85 sm:mt-1.5 sm:text-sm">{d ? t(`systems.${d.code}.body`) : intro ? t('introBody') : t('allBody')}</p>
                </div>
                <ul className="mt-3 flex gap-1.5 sm:mt-4" aria-hidden="true">
                  {disciplines.map((x, i) => {
                    const on = disciplineReveal(i, phases.reveal) > 0.05
                    return (
                      <li
                        key={x.code}
                        className={cn('h-1.5 flex-1 rounded-full transition-all duration-500', i === active ? 'opacity-100' : on ? 'opacity-60' : 'opacity-20')}
                        style={{ background: x.color }}
                        title={tr(x.name, locale)}
                      />
                    )
                  })}
                </ul>
              </>
            )
          })()}
        </div>

        {/* BIM clash panel */}
        <div
          aria-hidden={chapter !== 'clash'}
          className={cn(
            'pointer-events-none absolute inset-x-4 top-24 z-10 rounded-2xl sm:inset-x-auto sm:w-80 border border-white/10 bg-night/85 p-3 sm:p-4 backdrop-blur-md transition-all duration-700 sm:end-20 sm:top-28 short:end-4! short:top-20! short:w-72! short:p-3!',
            chapter === 'clash' ? 'opacity-100' : 'translate-y-3 opacity-0',
          )}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">{t('clashPanel.title', { floor: CLASH_FLOOR + 1 })}</p>
          <p className="mt-2 text-xs leading-relaxed text-paper/85">{t('clashPanel.explain')}</p>
          <ul className="mt-2 space-y-1.5 sm:mt-3 sm:space-y-2">
            {(['PL', 'FF', 'EL'] as const).map((code, i) => {
              const status = phases.clash < 0.45 + i * 0.05 ? 'detected' : phases.clash < 0.7 + i * 0.03 ? 'rerouting' : 'resolved'
              return (
                <li key={code} className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-paper/90">{t(`clashPanel.items.${code}`)}</span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                      status === 'detected' && 'bg-red-500/20 text-red-300',
                      status === 'rerouting' && 'bg-amber-400/20 text-amber-200',
                      status === 'resolved' && 'bg-emerald-500/20 text-emerald-300',
                    )}
                  >
                    {t(`clashPanel.${status}`)}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className={cn('mt-3 border-t border-white/10 pt-3 text-xs font-semibold', phases.clash >= 0.76 ? 'text-emerald-300' : 'text-red-300')}>
            {phases.clash >= 0.76 ? t('clashPanel.summaryDone') : t('clashPanel.summaryOpen', { count: 3 })}
          </p>
        </div>

        {/* chapter navigation */}
        <nav aria-label={t('chapterNav')} className="absolute end-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-3 sm:flex short:hidden">
          {chapters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => goTo(c.id)}
              aria-current={chapter === c.id ? 'step' : undefined}
              className="group flex items-center justify-end gap-3"
            >
              <span className={cn('text-xs font-medium transition-opacity', chapter === c.id ? 'text-white opacity-100' : 'text-mist opacity-0 group-hover:opacity-100', 'rounded-full bg-night/70 px-2 py-0.5 backdrop-blur-sm')}>
                {t(`chapters.${c.id}.short`)}
              </span>
              <span className={cn('flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-semibold transition-all', chapter === c.id ? 'border-teal-bright bg-teal text-on-teal' : 'border-white/20 bg-night/70 text-mist backdrop-blur-sm group-hover:border-white/50')}>
                {String(i + 1).padStart(2, '0')}
              </span>
            </button>
          ))}
        </nav>

        {/* mobile chapter chips */}
        <nav aria-label={t('chapterNav')} className="absolute inset-x-0 top-20 z-10 flex justify-center gap-1.5 sm:hidden">
          {chapters.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => goTo(c.id)}
              aria-label={t(`chapters.${c.id}.short`)}
              aria-current={chapter === c.id ? 'step' : undefined}
              className={cn('tap h-1.5 rounded-full transition-all', chapter === c.id ? 'w-8 bg-teal-bright' : 'w-4 bg-white/25')}
            />
          ))}
        </nav>

        {/* progress and skip */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          {/* Leaves room for the assistant button in the corner when it is shown. */}
          <div className="container-kem flex items-center justify-between gap-4 pb-6 short:pb-3 [[data-assistant]_&]:pe-36 sm:[[data-assistant]_&]:pe-40">
            <div className="relative h-px flex-1 bg-white/10">
              <div className="h-px bg-teal-bright transition-[width] duration-150" style={{ width: `${scrolled * 100}%` }} />
              {/* one mark where each step starts */}
              {chapters.slice(1).map((c) => (
                <span
                  key={c.id}
                  aria-hidden="true"
                  className={cn('absolute -top-[3px] h-[7px] w-[7px] -translate-x-1/2 rounded-full border rtl:translate-x-1/2', scrolled >= scrollFromStory(c.start) ? 'border-teal-bright bg-teal-bright' : 'border-white/30 bg-night')}
                  style={{ insetInlineStart: `${scrollFromStory(c.start) * 100}%` }}
                />
              ))}
            </div>
            <button type="button" onClick={() => goTo('skip')} className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-mist transition hover:border-teal-bright hover:text-white">
              {t('skip')}
            </button>
          </div>
        </div>

        {progress < 0.01 && (
          <div className="pointer-events-none absolute end-6 bottom-24 hidden sm:flex lg:end-10 short:hidden">
            <span className="flex flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-mist">
              {t('scroll')}
              <span className="h-8 w-px animate-pulse-glow bg-gradient-to-b from-teal-bright to-transparent" />
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
