import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { PortalFrame } from '@/components/portal/PortalFrame'
import { ProgressBar, ProgressRing } from '@/components/portal/Progress'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import { countAwaitingSubmittals, getPortalProjects, overallProgress } from '@/lib/portal/server'
import { requirePortalUser } from '@/lib/portal/session'
import { whatsappUrl } from '@/lib/site'
import { getSite } from '@/lib/server/siteSettings'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Client portal' }

const statusStyle = { active: 'bg-teal/20 text-teal-soft', onHold: 'bg-amber-400/15 text-amber-200', completed: 'bg-emerald-500/15 text-emerald-300' } as const

export default async function PortalDashboard({ params }: LocaleParams) {
  const site = await getSite()
  const locale = await resolveLocale(params)
  const { user, clients } = await requirePortalUser(locale)
  const t = await getTranslations('portal')
  const projects = await getPortalProjects(user.email)
  const awaiting = await countAwaitingSubmittals(projects.map((p) => p.id))

  return (
    <PortalFrame email={user.email} company={clients.map((c) => c.name).join(', ')}>
      <h1 className="heading-lg">{t('dashboard.title')}</h1>
      {!clients.length ? (
        <div className="card mt-8 max-w-2xl p-8">
          <h2 className="font-display text-xl font-semibold text-white">{t('dashboard.notLinkedTitle')}</h2>
          <p className="mt-3 text-mist">{t('dashboard.notLinked', { email: site.email })}</p>
          <a href={whatsappUrl(t('dashboard.notLinkedTitle'), site.whatsapp)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block text-sm font-semibold text-teal-soft hover:text-white">
            WhatsApp →
          </a>
        </div>
      ) : !projects.length ? (
        <p className="mt-6 text-mist">{t('dashboard.empty')}</p>
      ) : (
        <>
          <p className="lead mt-4">{t('dashboard.lead', { count: projects.length })}</p>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {projects.map((p) => {
              const progress = overallProgress(p)
              return (
                <li key={p.id}>
                  <Link href={`/portal/projects/${p.id}`} className="card group flex h-full flex-col gap-6 p-6 transition hover:-translate-y-0.5 hover:border-white/20 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        {p.reference && (
                          <p className="font-mono text-xs text-mist" dir="ltr">
                            {p.reference}
                          </p>
                        )}
                        <h2 className="mt-1 font-display text-xl font-semibold text-white">{p.title}</h2>
                        {p.location && <p className="mt-1 text-sm text-mist">{p.location}</p>}
                        <span className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[p.status]}`}>{t(`status.${p.status}`)}</span>
                      </div>
                      <ProgressRing value={progress} />
                    </div>
                    <div className="mt-auto">
                      <p className="mb-2 flex justify-between text-xs text-mist">
                        <span>{t('dashboard.overall')}</span>
                        <span>
                          {t('dashboard.currentPhase')}: <span className="font-semibold text-white">{t(`phases.${p.currentPhase}`)}</span>
                        </span>
                      </p>
                      <ProgressBar value={progress} label={t('dashboard.overall')} />
                      {(awaiting.get(p.id) ?? 0) > 0 && (
                        <p className="mt-4 flex items-center gap-2 text-xs text-sky-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                          {t('submittals.title')}: {t('submittals.pending', { count: awaiting.get(p.id)! })}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </PortalFrame>
  )
}
