'use client'

import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { disciplineByCode } from '@/content/disciplines'
import { type Project, placeOf } from '@/content/projects'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/cn'
import { caseStudyLive } from '@/lib/nav'
import { ProjectCover } from './ProjectCover'
import { statusStyles } from './statusStyles'

export function ProjectCard({ project, href }: { project: Project; href?: string }) {
  const t = useTranslations()
  const locale = useLocale()
  const body = (
    <>
      <div data-theme="dark" className="relative aspect-[16/10] overflow-hidden bg-night">
        {project.cover ? (
          <Image src={project.cover.url} alt={project.cover.alt || tr(project.title, locale)} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <ProjectCover seed={project.slug} sector={project.sector} disciplines={project.disciplines} className="h-full w-full transition duration-700 group-hover:scale-105" />
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4">
          <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur', project.cover ? 'bg-black/60 text-white' : statusStyles[project.status])}>{t(`projects.status.${project.status}`)}</span>
          {project.sample && <span className="sample-badge backdrop-blur">{t('common.sample')}</span>}
          {project.earlier && <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{t('projects.earlier')}</span>}
        </div>
        {caseStudyLive(project.caseStudy) && (
          <span className="absolute bottom-3 end-3 rounded-full bg-teal px-2.5 py-1 text-[11px] font-semibold text-on-teal">{t('projects.has3d')}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-mist">
          {placeOf(project, locale)} · {t(`calc.types.${project.sector}`)}{project.year ? ` · ${project.year}` : ''}
        </p>
        <h3 className="mt-2 font-display text-xl font-semibold text-white">{tr(project.title, locale)}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-mist">{tr(project.summary, locale)}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={t('calc.disciplines')}>
          {project.disciplines.map((c) => (
            <li key={c} className="disc-text rounded px-1.5 py-0.5 font-mono text-[10px] font-bold" style={{ color: disciplineByCode[c].color, background: `${disciplineByCode[c].color}1f` }} dir="ltr">
              {c}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
  const cls = 'card group flex h-full flex-col overflow-hidden transition duration-300'
  return href ? (
    <Link href={href} className={cn(cls, 'hover:-translate-y-1 hover:border-white/20')}>
      {body}
    </Link>
  ) : (
    <article className={cls}>{body}</article>
  )
}
