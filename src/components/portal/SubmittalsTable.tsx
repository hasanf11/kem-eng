import { getTranslations } from 'next-intl/server'
import { Icon } from '@/components/ui/Icon'
import { disciplineByCode } from '@/content/disciplines'
import { cn } from '@/lib/cn'
import { reviewCodeColors, reviewCodes, type ReviewCode } from '@/lib/submittals/codes'
import type { ClientFile, Submittal } from '@/payload-types'

/** Submittal log for a project: summary by review code, then one expandable row per submittal. */
export async function SubmittalsTable({ submittals, locale }: { submittals: Submittal[]; locale: string }) {
  const t = await getTranslations('portal.submittals')
  const date = (v?: string | null) => (v ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(v)) : null)
  const today = new Date().toISOString().slice(0, 10)
  const awaiting = submittals.filter((s) => s.status !== 'returned').length
  const counts = reviewCodes.map((c) => ({ c, n: submittals.filter((s) => s.status === 'returned' && s.code === c).length }))

  if (!submittals.length) return <p className="mt-4 text-sm text-mist">{t('none')}</p>

  return (
    <div className="mt-6">
      <ul className="flex flex-wrap gap-2" aria-label={t('code')}>
        {counts.map(({ c, n }) => (
          <li key={c} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded font-bold text-on-color" style={{ background: reviewCodeColors[c] }}>
              {c}
            </span>
            <span className="text-mist">{t(`codes.${c}`)}</span>
            <span className="font-semibold text-white">{n}</span>
          </li>
        ))}
        <li className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm">
          <span className="h-2 w-2 rounded-full bg-sky-400" />
          <span className="text-mist">{t('awaiting')}</span>
          <span className="font-semibold text-white">{awaiting}</span>
        </li>
      </ul>

      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line">
        {submittals.map((s) => {
          const code = s.status === 'returned' ? (s.code as ReviewCode | null) : null
          const overdue = s.status !== 'returned' && s.dueOn && s.dueOn.slice(0, 10) < today
          const docs = (s.documents ?? []).filter((d): d is ClientFile => typeof d === 'object' && d.visibleToClient === true)
          return (
            <li key={s.id}>
              <details className="group">
                <summary className="grid cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-3 transition hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden">
                  <span
                    className={cn('flex h-9 w-9 items-center justify-center rounded-lg font-display text-base font-bold', code ? 'text-on-color' : 'border border-line text-mist')}
                    style={code ? { background: reviewCodeColors[code] } : undefined}
                    title={code ? t(`codes.${code}`) : t(`statuses.${s.status}`)}
                  >
                    {code ?? '·'}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-white">
                      <span className="me-2 font-mono text-xs text-mist">
                        <bdi dir="ltr">{s.number}</bdi>
                      </span>
                      {s.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-mist">
                      {[s.discipline && disciplineByCode[s.discipline] ? s.discipline : null, t(`kinds.${s.kind}`), `${t('revision')} ${s.revision ?? 0}`].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span className="flex items-center gap-3 text-end text-xs">
                    <span className="hidden sm:block">
                      <span className={cn('block font-semibold', code ? 'text-white' : 'text-sky-300')}>{code ? t(`codes.${code}`) : t(`statuses.${s.status}`)}</span>
                      {overdue ? (
                        <span className="block text-red-300">{t('overdue')}</span>
                      ) : (
                        <span className="block text-mist">{code ? date(s.returnedOn) : s.dueOn ? t('due', { date: date(s.dueOn)! }) : date(s.submittedOn)}</span>
                      )}
                    </span>
                    <Icon name="arrow" className="h-4 w-4 rotate-90 text-mist transition group-open:-rotate-90" />
                  </span>
                </summary>
                <div className="grid gap-5 border-t border-line bg-night/40 px-4 py-5 sm:grid-cols-2">
                  <div className="grid content-start gap-2 text-sm">
                    <p className="sm:hidden">
                      <span className="font-semibold text-white">{code ? t(`codes.${code}`) : t(`statuses.${s.status}`)}</span>
                    </p>
                    {s.submittedOn && <p className="text-mist">{t('submitted', { date: date(s.submittedOn)! })}</p>}
                    {s.dueOn && <p className={overdue ? 'text-red-300' : 'text-mist'}>{t('due', { date: date(s.dueOn)! })}</p>}
                    {s.returnedOn && s.status === 'returned' && <p className="text-mist">{t('returned', { date: date(s.returnedOn)! })}</p>}
                    {s.comments && (
                      <div className="mt-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-mist">{t('comments')}</p>
                        <p className="mt-1 whitespace-pre-line text-paper">{s.comments}</p>
                      </div>
                    )}
                    {docs.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-mist">{t('documents')}</p>
                        <ul className="mt-2 grid gap-1.5">
                          {docs.map((d) => (
                            <li key={d.id}>
                              <a href={`/api/portal/files/${d.id}`} className="flex items-center gap-2 text-paper hover:text-teal-soft">
                                <Icon name="download" className="h-3.5 w-3.5 text-teal-bright" /> {d.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  {(s.history?.length ?? 0) > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-mist">{t('history')}</p>
                      <ol className="mt-3 grid gap-2 border-s border-line ps-4 text-xs">
                        {[...(s.history ?? [])]
                          .filter((h) => h.status !== 'preparing')
                          .reverse()
                          .map((h, i) => (
                            <li key={h.id ?? i} className="relative">
                              <span className="absolute -start-[21px] top-1 h-2 w-2 rounded-full" style={{ background: h.code ? reviewCodeColors[h.code as ReviewCode] : '#38bdf8' }} />
                              <span className="text-mist">{date(h.at)}</span>{' '}
                              <span className="text-paper">
                                {h.code ? `${h.code} · ${t(`codes.${h.code}`)}` : h.status ? t(`statuses.${h.status}`) : ''} · {t('revision')} {h.revision ?? 0}
                              </span>
                            </li>
                          ))}
                      </ol>
                    </div>
                  )}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
