'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { disciplines } from '@/content/disciplines'
import type { Project } from '@/content/projects'
import { tr } from '@/content/types'
import { locations, projectTypes } from '@/lib/calculators/rates'
import { cn } from '@/lib/cn'
import { projectLinksLive } from '@/lib/nav'
import { ProjectCard } from './ProjectCard'

type Filters = { sector: string; region: string; discipline: string; status: string }
/** Projects listed before "Show all" is pressed. */
const FIRST = 9
const empty: Filters = { sector: '', region: '', discipline: '', status: '' }

export function ProjectsGallery({ projects }: { projects: Project[] }) {
  const t = useTranslations()
  const locale = useLocale()
  const [f, setF] = useState<Filters>(empty)
  const [all, setAll] = useState(false)

  const shown = useMemo(
    () =>
      projects.filter(
        (p) =>
          (!f.sector || p.sector === f.sector) &&
          (!f.region || p.region === f.region) &&
          (!f.status || p.status === f.status) &&
          (!f.discipline || p.disciplines.includes(f.discipline as Project['disciplines'][number])),
      ),
    [projects, f],
  )

  const sectors = projectTypes.filter((s) => projects.some((p) => p.sector === s))
  const select = 'w-full min-w-0 rounded-full border border-line bg-ink px-4 py-2.5 text-sm text-white focus:border-teal-bright sm:w-auto'
  const active = Object.values(f).some(Boolean)
  const folded = !all && !active && shown.length > FIRST

  return (
    <div>
      <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:gap-3" role="group" aria-label={t('projects.filters')}>
        <select aria-label={t('calc.projectType')} value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value })} className={select}>
          <option value="">{t('projects.allSectors')}</option>
          {sectors.map((s) => (
            <option key={s} value={s}>
              {t(`calc.types.${s}`)}
            </option>
          ))}
        </select>
        <select aria-label={t('calc.disciplines')} value={f.discipline} onChange={(e) => setF({ ...f, discipline: e.target.value })} className={select}>
          <option value="">{t('projects.allDisciplines')}</option>
          {disciplines.map((d) => (
            <option key={d.code} value={d.code}>
              {d.code} · {tr(d.name, locale)}
            </option>
          ))}
        </select>
        <select aria-label={t('projects.status.label')} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })} className={select}>
          <option value="">{t('projects.allStatuses')}</option>
          {(['completed', 'construction', 'design'] as const).map((s) => (
            <option key={s} value={s}>
              {t(`projects.status.${s}`)}
            </option>
          ))}
        </select>
        <div className="order-last col-span-2 flex gap-1 rounded-full border border-line p-1 sm:order-none sm:col-span-1">
          {(['', ...locations] as const).map((r) => (
            <button
              key={r || 'all'}
              type="button"
              aria-pressed={f.region === r}
              onClick={() => setF({ ...f, region: r })}
              className={cn('flex-1 rounded-full px-3.5 py-2 text-sm transition sm:flex-none sm:py-1.5', f.region === r ? 'bg-teal text-on-teal' : 'text-mist hover:text-white')}
            >
              {r ? t(`calc.locations.${r}`) : t('projects.allRegions')}
            </button>
          ))}
        </div>
        {active && (
          <button type="button" onClick={() => setF(empty)} className="justify-self-start py-2 text-sm text-teal-soft underline">
            {t('projects.reset')}
          </button>
        )}
        <p className="justify-self-end text-sm text-mist sm:ms-auto" aria-live="polite">
          {t('projects.count', { count: shown.length })}
        </p>
      </div>

      <h2 className="sr-only">{t('nav.projects')}</h2>
      {shown.length ? (
        <ul className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {shown.map((p, i) => (
            <li key={p.slug} className={cn(folded && i >= FIRST && 'hidden')}>
              <ProjectCard project={p} href={projectLinksLive ? `/projects/${p.slug}` : undefined} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-16 text-center text-mist">{t('projects.none')}</p>
      )}
      {folded && (
        <div className="mt-10 text-center">
          <button type="button" onClick={() => setAll(true)} className="rounded-full border border-line bg-ink px-7 py-3.5 text-sm font-semibold text-white transition hover:border-teal-bright">
            {t('projects.showAll', { count: shown.length })}
          </button>
        </div>
      )}
    </div>
  )
}
