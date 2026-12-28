'use client'

import { useLocale, useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { disciplineByCode, type DisciplineCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { getLenis, scrollToY } from '@/components/providers/SmoothScroll'
import { Icon } from '@/components/ui/Icon'
import { Link } from '@/i18n/navigation'
import { caseStudies } from '@/lib/caseStudies/registry'
import type { CaseStudyId } from '@/lib/caseStudies/types'
import { cn } from '@/lib/cn'

const CaseStudyCanvas = dynamic(() => import('./CaseStudyCanvas'), { ssr: false })

function supportsWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function CaseStudyViewer({ id, title, backHref }: { id: CaseStudyId; title: string; backHref: string }) {
  const spec = caseStudies[id]
  const t = useTranslations('caseStudy')
  const tn = useTranslations()
  const locale = useLocale()
  const disciplinesInModel = useMemo(() => [...new Set(spec.elements.map((e) => e.d))] as DisciplineCode[], [spec])
  const [layers, setLayers] = useState<Set<DisciplineCode>>(() => new Set(disciplinesInModel))
  const [xray, setXray] = useState(0.55)
  const [cut, setCut] = useState(spec.top)
  const [stop, setStop] = useState(0)
  const [gl, setGl] = useState<'pending' | 'yes' | 'no'>('pending')
  const [reduced, setReduced] = useState(false)
  const [dpr, setDpr] = useState(1.5)
  const markers = useRef<(HTMLElement | null)[]>([])
  const viewer = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setGl(supportsWebGL() ? 'yes' : 'no')
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    setDpr(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2))
  }, [])

  const go = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(spec.stops.length - 1, i))
      setStop(next)
      const d = spec.stops[next].d
      // Make sure the system being explained is visible.
      if (d) setLayers((prev) => (prev.has(d) ? prev : new Set([...prev, d])))
    },
    [spec],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea, select')) return
      if (e.key === 'ArrowRight') go(stop + (document.dir === 'rtl' ? -1 : 1))
      if (e.key === 'ArrowLeft') go(stop + (document.dir === 'rtl' ? 1 : -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, stop])

  // On large screens the wheel zooms the model or scrolls the panel. At the end of the panel the page goes on to
  // the footer, and until it is back at the top the wheel moves the page everywhere.
  useEffect(() => {
    const el = root.current
    if (!el) return
    let pageMoved = 0
    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement
      const canvas = viewer.current?.querySelector('canvas')
      const wide = window.innerWidth >= 1024
      const take = () => {
        e.preventDefault()
        e.stopPropagation()
      }
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY
      const movePage = () => {
        take()
        pageMoved = e.timeStamp
        const lenis = getLenis()
        if (lenis) lenis.scrollTo(lenis.targetScroll + dy)
        else window.scrollBy(0, dy)
      }
      if (wide && !e.ctrlKey) {
        if (window.scrollY > 1) return movePage()
        // The end of the same movement must not zoom the model as soon as the page is back at the top.
        if (dy < 0 && e.timeStamp - pageMoved < 250) {
          pageMoved = e.timeStamp
          return take()
        }
      }
      if (target === canvas) return // the model's own controls zoom it
      if (viewer.current?.contains(target)) {
        // Buttons and labels over the model pass the wheel on to it. On narrow screens the settings below it scroll with the page.
        if (!canvas || (!wide && target.closest('[data-model-settings]'))) return
        take()
        canvas.dispatchEvent(new WheelEvent('wheel', e))
        return
      }
      const list = panel.current
      if (!wide || !list || e.ctrlKey) return
      const room = dy > 0 ? list.scrollTop + list.clientHeight < list.scrollHeight - 1 : list.scrollTop > 0
      if (!room) return dy > 0 ? movePage() : take()
      if (list.contains(target)) return
      take()
      list.scrollTop += dy
    }
    el.addEventListener('wheel', onWheel, { passive: false, capture: true })
    return () => el.removeEventListener('wheel', onWheel, { capture: true })
  }, [])

  // A new step starts with its explanation in view.
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
  }, [stop])

  const current = spec.stops[stop]
  const labels = spec.stops.map((s, i) => `${i}. ${tr(s.title, locale)}`)
  const toggle = (d: DisciplineCode) =>
    setLayers((prev) => {
      const next = new Set(prev)
      if (next.has(d)) next.delete(d)
      else next.add(d)
      return next
    })

  return (
    <>
    <div ref={root} data-lenis-prevent-wheel className="lg:grid lg:h-[calc(100dvh-8rem)] lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-[minmax(0,1fr)]">
      <div ref={viewer} data-theme="dark" className="relative scroll-mt-20 bg-night text-paper lg:h-full lg:overflow-hidden">
      <div className="relative h-[52svh] min-h-[340px] overflow-hidden lg:absolute lg:inset-0 lg:h-auto">
        {gl === 'yes' ? (
          <CaseStudyCanvas
            dpr={dpr}
            camera={current.camera}
            label={t('canvasLabel', { title })}
            spec={spec}
            layers={layers}
            xray={xray}
            cut={cut}
            stop={stop}
            reduced={reduced}
            markers={markers}
          />
        ) : gl === 'no' ? (
          <div className="grid h-full place-items-center p-8 text-center text-mist">{t('noWebgl')}</div>
        ) : null}

        {gl === 'yes' && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {spec.stops.map((s, i) =>
              s.marker ? (
                <button
                  key={s.id}
                  ref={(el) => {
                    markers.current[i] = el
                  }}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={labels[i]}
                  style={{
                    visibility: 'hidden',
                    background: i === stop ? (s.d ? disciplineByCode[s.d].color : '#1fa3b3') : 'rgba(7,10,15,0.85)',
                    borderColor: s.d ? disciplineByCode[s.d].color : '#1fa3b3',
                  }}
                  className="pointer-events-auto absolute top-0 left-0 grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold text-white shadow-lg"
                >
                  {i}
                </button>
              ) : null,
            )}
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <Link href={backHref} className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-night/70 px-4 py-2 text-sm text-white backdrop-blur hover:border-teal-bright">
            <Icon name="arrow" className="h-4 w-4 -scale-x-100 rtl:scale-x-100" /> {t('back')}
          </Link>
          <p className="hidden rounded-full bg-night/70 px-3 py-1.5 text-xs text-mist backdrop-blur sm:block">{t('hint')}</p>
        </div>

      </div>

        {/* Layer toggles and view controls: below the model on phones, over it on large screens */}
        <div data-model-settings className="space-y-3 border-b border-line p-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:border-0 lg:bg-gradient-to-t lg:from-night lg:via-night/80 lg:to-transparent lg:pt-10">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('layers')}>
            {disciplinesInModel.map((d) => {
              const on = layers.has(d)
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(d)}
                  className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition', on ? 'border-white/25 bg-white/10 text-white' : 'border-white/10 text-mist line-through')}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: disciplineByCode[d].color, opacity: on ? 1 : 0.35 }} aria-hidden="true" />
                  {tr(disciplineByCode[d].name, locale)}
                </button>
              )
            })}
          </div>
          <div className="grid gap-3 text-xs text-mist sm:grid-cols-2 sm:gap-6">
            <label className="flex items-center gap-3">
              <span className="w-20 shrink-0">{t('xray')}</span>
              <input type="range" min={0} max={1} step={0.01} value={xray} onChange={(e) => setXray(Number(e.target.value))} className="w-full accent-teal-bright" />
            </label>
            <label className="flex items-center gap-3">
              <span className="w-20 shrink-0">{t('section')}</span>
              <input
                type="range"
                min={spec.bottom + 1}
                max={spec.top}
                step={0.1}
                value={cut}
                onChange={(e) => setCut(Number(e.target.value))}
                aria-valuetext={t('sectionValue', { level: Math.round(((cut - spec.bottom) / (spec.top - spec.bottom)) * 100) })}
                className="w-full accent-teal-bright"
              />
            </label>
          </div>
        </div>
      </div>

      <aside className="border-line bg-ink lg:flex lg:min-h-0 lg:flex-col lg:border-s">
        {/* Always in view: the project and the step buttons */}
        <div className="border-b border-line p-6 pb-5 lg:shrink-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-bright">{t('eyebrow')}</p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-white">{title}</h1>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button type="button" onClick={() => go(stop - 1)} disabled={stop === 0} className="rounded-full border border-white/15 px-4 py-2 text-sm text-white hover:border-teal-bright disabled:opacity-30">
              {t('prev')}
            </button>
            <span className="text-xs text-mist">{t('stepOf', { n: stop + 1, total: spec.stops.length })}</span>
            <button type="button" onClick={() => go(stop + 1)} disabled={stop === spec.stops.length - 1} className="rounded-full bg-teal px-4 py-2 text-sm font-semibold text-on-teal hover:bg-teal-bright disabled:opacity-30">
              {t('next')}
            </button>
          </div>
        </div>

        <div ref={panel} className="p-6 pb-24 [scrollbar-color:rgb(255_255_255/0.25)_transparent] [scrollbar-width:thin] lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain">
          <section className="rounded-2xl border border-line bg-night/60 p-5" aria-live="polite">
            {current.d && (
              <p className="disc-text flex items-center gap-2 text-xs font-semibold" style={{ color: disciplineByCode[current.d].color }}>
                <span className="h-2 w-2 rounded-full" style={{ background: disciplineByCode[current.d].color }} aria-hidden="true" />
                {tr(disciplineByCode[current.d].name, locale)}
              </p>
            )}
            <h2 className="mt-2 font-display text-lg font-semibold text-white">{tr(current.title, locale)}</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">{tr(current.text, locale)}</p>
            {current.facts && (
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {current.facts.map((f) => (
                  <div key={f.label.en} className="rounded-xl bg-white/[0.04] p-3">
                    <dt className="text-[11px] text-mist">{tr(f.label, locale)}</dt>
                    <dd className="mt-1 text-start font-display text-base font-semibold text-white" dir={/^[\d\s.,+%×–-]+$/.test(f.value) ? 'ltr' : 'auto'}>{tr({ en: f.value }, locale)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <ol className="mt-6 space-y-1.5" aria-label={t('steps')}>
            {spec.stops.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    go(i)
                    // On phones the model sits above the list: bring it into view.
                    if (window.innerWidth < 1024) viewer.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
                  }}
                  aria-current={i === stop ? 'step' : undefined}
                  className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-sm transition', i === stop ? 'bg-white/[0.07] text-white' : 'text-mist hover:bg-white/[0.04] hover:text-white')}
                >
                  <span
                    className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] font-bold", i === stop && "text-on-color")}
                    style={{ borderColor: s.d ? disciplineByCode[s.d].color : '#1fa3b3', background: i === stop ? (s.d ? disciplineByCode[s.d].color : '#1fa3b3') : 'transparent' }}
                  >
                    {i}
                  </span>
                  {tr(s.title, locale)}
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-6 rounded-2xl border border-teal/30 bg-teal/10 p-5">
            <p className="text-sm text-white">{t('cta.text')}</p>
            <Link href="/start-project" className="mt-3 inline-flex rounded-full bg-teal px-4 py-2 text-sm font-semibold text-on-teal hover:bg-teal-bright">
              {tn('nav.startProject')}
            </Link>
          </div>
          <p className="mt-6 text-xs text-mist">{t('illustrative')}</p>
        </div>
      </aside>
    </div>
      {/* Leads on to the rest of the page */}
      <button
        type="button"
        onClick={() => scrollToY(window.scrollY + window.innerHeight)}
        className="hidden h-12 w-full items-center justify-center gap-2 border-t border-line bg-night text-sm text-mist transition hover:text-white lg:flex"
      >
        {t('more')} <Icon name="chevron" className="h-4 w-4" />
      </button>
    </>
  )
}
