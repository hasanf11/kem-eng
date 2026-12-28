import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { PortalFrame } from '@/components/portal/PortalFrame'
import { ProgressBar, ProgressRing } from '@/components/portal/Progress'
import { Icon } from '@/components/ui/Icon'
import { disciplineByCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { resolveLocale } from '@/i18n/params'
import { cn } from '@/lib/cn'
import { documentCategories, projectPhases } from '@/lib/portal/constants'
import { getPortalProject, getProjectFiles, getProjectSubmittals, overallProgress } from '@/lib/portal/server'
import { SubmittalsTable } from '@/components/portal/SubmittalsTable'
import { requirePortalUser } from '@/lib/portal/session'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Client portal' }

type Props = { params: Promise<{ locale: string; id: string }> }

export default async function PortalProjectPage({ params }: Props) {
  const locale = await resolveLocale(params)
  const { id } = await params
  const { user, clients } = await requirePortalUser(locale)
  const project = await getPortalProject(user.email, id)
  if (!project) notFound()
  const t = await getTranslations('portal')
  const [files, submittals] = await Promise.all([getProjectFiles(project.id), getProjectSubmittals(project.id)])
  const date = (v?: string | null) => (v ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(v)) : null)
  const phases = projectPhases.map((phase) => project.phases?.find((p) => p.phase === phase) ?? { phase, status: 'pending' as const, progress: 0, start: null, end: null })
  const byCategory = documentCategories.map((c) => ({ c, items: files.filter((f) => f.category === c) })).filter((g) => g.items.length)
  const updates = [...(project.updates ?? [])].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <PortalFrame email={user.email} company={clients.map((c) => c.name).join(', ')} back>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          {project.reference && (
            <p className="font-mono text-sm text-mist" dir="ltr">
              {project.reference}
            </p>
          )}
          <h1 className="heading-lg mt-1">{project.title}</h1>
          <p className="mt-2 text-mist">
            {project.location ? `${project.location} · ` : ''}
            {t(`status.${project.status}`)}
          </p>
        </div>
        <ProgressRing value={overallProgress(project)} size={110} />
      </div>

      <section className="mt-12">
        <h2 className="font-display text-xl font-semibold text-white">{t('project.phases')}</h2>
        <ol className="mt-6 grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          {phases.map((p, i) => {
            const pct = p.status === 'done' ? 100 : (p.progress ?? 0)
            return (
              <li
                key={p.phase}
                className={cn('card p-5', p.status === 'active' && 'border-teal-bright/60 bg-teal/10', p.status === 'done' && 'opacity-90')}
                aria-current={p.status === 'active' ? 'step' : undefined}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-mist">{String(i + 1).padStart(2, '0')}</span>
                  <span className={cn('text-xs font-semibold', p.status === 'done' ? 'text-emerald-300' : p.status === 'active' ? 'text-teal-soft' : 'text-mist')}>{t(`phaseStatus.${p.status}`)}</span>
                </div>
                <p className="mt-2 font-semibold text-white">{t(`phases.${p.phase}`)}</p>
                <div className="mt-3">
                  <ProgressBar value={pct} color={p.status === 'done' ? '#22c55e' : '#1fa3b3'} label={t(`phases.${p.phase}`)} />
                </div>
                {(p.start || p.end) && (
                  <p className="mt-2 text-xs text-mist" dir="ltr">
                    {date(p.start) ?? '…'} → {date(p.end) ?? '…'}
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      <div className="mt-12 grid gap-6 lg:grid-cols-5">
        <section className="card p-6 sm:p-8 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold text-white">{t('project.disciplines')}</h2>
          {project.disciplines?.length ? (
            <ul className="mt-6 grid gap-4">
              {project.disciplines.map((d) => {
                const disc = disciplineByCode[d.code]
                return (
                  <li key={d.code}>
                    <p className="mb-1.5 flex justify-between text-sm">
                      <span className="text-paper">
                        <span className="disc-text me-2 font-mono text-xs font-bold" style={{ color: disc.color }}>
                          <bdi dir="ltr">{d.code}</bdi>
                        </span>
                        {tr(disc.name, locale)}
                      </span>
                      <span className="text-mist">{d.progress ?? 0}%</span>
                    </p>
                    <ProgressBar value={d.progress ?? 0} color={disc.color} label={tr(disc.name, locale)} />
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-mist">{t('project.noDisciplines')}</p>
          )}
        </section>

        <section className="card p-6 sm:p-8 lg:col-span-3">
          <h2 className="font-display text-xl font-semibold text-white">{t('project.documents')}</h2>
          {byCategory.length ? (
            <div className="mt-6 grid gap-6">
              {byCategory.map(({ c, items }) => (
                <div key={c}>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t(`categories.${c}`)}</h3>
                  <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
                    {items.map((f) => (
                      <li key={f.id} className="flex items-center justify-between gap-4 px-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm text-white">{f.title}</p>
                          <p className="text-xs text-mist">
                            {[f.discipline, f.revision, date(f.createdAt)].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <a href={`/api/portal/files/${f.id}`} className="flex shrink-0 items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-white hover:border-teal-bright hover:text-teal-soft">
                          <Icon name="download" className="h-3.5 w-3.5" /> {t('project.download')}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-mist">{t('project.noDocuments')}</p>
          )}
        </section>
      </div>

      <section id="submittals" className="card mt-6 scroll-mt-28 p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-white">{t('submittals.title')}</h2>
        <SubmittalsTable submittals={submittals} locale={locale} />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="card p-6 sm:p-8 lg:col-span-3">
          <h2 className="font-display text-xl font-semibold text-white">{t('project.updates')}</h2>
          {updates.length ? (
            <ol className="mt-6 grid gap-5 border-s border-line ps-5">
              {updates.map((u) => (
                <li key={u.id ?? u.date} className="relative">
                  <span className="absolute -start-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-teal-bright" />
                  <p className="text-xs text-mist">{date(u.date)}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-paper">{u.text}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-sm text-mist">{t('project.noUpdates')}</p>
          )}
        </section>
        {(project.managerName || project.managerEmail) && (
          <section className="card p-6 sm:p-8 lg:col-span-2">
            <h2 className="font-display text-xl font-semibold text-white">{t('project.contact')}</h2>
            {project.managerName && <p className="mt-4 font-semibold text-white">{project.managerName}</p>}
            {project.managerEmail && (
              <a href={`mailto:${project.managerEmail}`} className="mt-3 flex items-center gap-2 text-sm text-paper hover:text-teal-soft">
                <Icon name="mail" className="h-4 w-4 text-teal-bright" /> <bdi dir="ltr">{project.managerEmail}</bdi>
              </a>
            )}
            {project.managerPhone && (
              <a href={`tel:${project.managerPhone.replace(/\s/g, '')}`} className="mt-2 flex items-center gap-2 text-sm text-paper hover:text-teal-soft">
                <Icon name="phone" className="h-4 w-4 text-teal-bright" /> <bdi dir="ltr">{project.managerPhone}</bdi>
              </a>
            )}
          </section>
        )}
      </div>
    </PortalFrame>
  )
}
