'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { AREA_MAX, AREA_MIN, clampArea } from '@/lib/calculators/params'
import { type LocationKey, locations, type ProjectType, projectTypes } from '@/lib/calculators/rates'

export function Label({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <span className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wider text-mist">
      {children}
      {aside}
    </span>
  )
}

export function TypeSelect({ value, onChange }: { value: ProjectType; onChange: (v: ProjectType) => void }) {
  const t = useTranslations('calc')
  return (
    <label className="grid gap-2">
      <Label>{t('projectType')}</Label>
      <select value={value} onChange={(e) => onChange(e.target.value as ProjectType)} className="rounded-xl border border-line bg-night px-4 py-3 text-sm text-white focus:border-teal-bright">
        {projectTypes.map((p) => (
          <option key={p} value={p}>
            {t(`types.${p}`)}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Slider for quick changes plus a number field for exact areas. */
export function AreaInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const t = useTranslations('calc')
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])
  const sliderMax = 150_000
  return (
    <div className="grid gap-3">
      <label htmlFor="calc-area">
        <Label>{t('area')}</Label>
      </label>
      <div className="flex items-center gap-3">
        <input
          id="calc-area"
          type="number"
          inputMode="numeric"
          min={AREA_MIN}
          max={AREA_MAX}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            const n = Number(e.target.value)
            if (n >= AREA_MIN && n <= AREA_MAX) onChange(Math.round(n))
          }}
          onBlur={() => onChange(clampArea(Number(draft)))}
          className="w-40 rounded-xl border border-line bg-night px-4 py-3 font-display text-lg text-white focus:border-teal-bright"
          dir="ltr"
        />
        <span className="text-sm text-mist">{t('areaUnit')}</span>
      </div>
      <input
        type="range"
        min={200}
        max={sliderMax}
        step={100}
        value={Math.min(value, sliderMax)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-teal-bright"
        aria-label={t('area')}
      />
      <p className="text-xs text-mist">{t('areaHint')}</p>
    </div>
  )
}

export function LocationPicker({ value, onChange }: { value: LocationKey; onChange: (v: LocationKey) => void }) {
  const t = useTranslations('calc')
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2">
        <Label>{t('location')}</Label>
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {locations.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={value === l}
            onClick={() => onChange(l)}
            className={cn('rounded-xl border px-3 py-2.5 text-sm font-medium transition', value === l ? 'border-teal-bright bg-teal/20 text-white' : 'border-line text-mist hover:text-white')}
          >
            {t(`locations.${l}`)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function OptionCards<T extends string>({ legend, options, value, onChange }: { legend: ReactNode; options: { value: T; title: ReactNode; text?: ReactNode }[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2">
        <Label>{legend}</Label>
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn('rounded-xl border p-4 text-start transition', value === o.value ? 'border-teal-bright bg-teal/15' : 'border-line hover:border-white/25')}
          >
            <span className="block text-sm font-semibold text-white">{o.title}</span>
            {o.text && <span className="mt-1 block text-xs leading-relaxed text-mist">{o.text}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function DisciplineToggles<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: ReactNode; color: string }[]
  value: T[]
  onChange: (v: T[]) => void
}) {
  const t = useTranslations('calc')
  const all = value.length === options.length
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 w-full">
        <Label
          aside={
            <button type="button" onClick={() => onChange(all ? [options[0].value] : options.map((o) => o.value))} className="tap text-xs font-semibold normal-case tracking-normal text-teal-soft hover:text-white">
              {all ? t('selectOne') : t('selectAll')}
            </button>
          }
        >
          {t('disciplines')}
        </Label>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value)
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => {
                const next = on ? value.filter((v) => v !== o.value) : [...value, o.value]
                if (next.length) onChange(options.map((x) => x.value).filter((x) => next.includes(x)))
              }}
              className={cn('flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition pointer-coarse:py-2.5', on ? 'border-white/25 bg-white/10 text-white' : 'border-line text-mist hover:text-white')}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: on ? o.color : 'transparent', boxShadow: `inset 0 0 0 1.5px ${o.color}` }} />
              {o.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Horizontal bars, one per discipline, scaled to the largest. */
export function Breakdown({ rows }: { rows: { key: string; label: ReactNode; color: string; value: ReactNode; share: number }[] }) {
  const max = Math.max(...rows.map((r) => r.share), 0.0001)
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.key} className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-paper">
              <span className="disc-text font-mono text-xs font-bold" style={{ color: r.color }} dir="ltr">
                {r.key}
              </span>
              {r.label}
            </span>
            <span className="shrink-0 whitespace-nowrap text-mist" dir="ltr">
              {r.value}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${(r.share / max) * 100}%`, background: r.color }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
