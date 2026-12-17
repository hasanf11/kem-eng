import Image from 'next/image'
import { useFormatter, useLocale, useTranslations } from 'next-intl'
import { disciplineByCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import type { InsightSummary } from '@/lib/insights/types'

export function InsightCard({ insight: a }: { insight: InsightSummary }) {
  const t = useTranslations('insights')
  const tc = useTranslations('common')
  const format = useFormatter()
  const locale = useLocale()
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-ink transition hover:border-white/20">
      <div className={`relative overflow-hidden bg-night ${a.cover ? 'aspect-[16/9]' : 'aspect-[16/5] sm:aspect-[16/9]'}`}>
        {a.cover ? (
          <Image src={a.cover.url} alt={a.cover.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid-bg absolute inset-0 flex items-end p-5" aria-hidden="true">
            <div className="flex gap-1.5">
              {a.disciplines.map((c) => (
                <span key={c} className="h-1.5 w-8 rounded-full" style={{ background: disciplineByCode[c]?.color }} />
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-mist">
          <span className="font-semibold text-teal-bright">{t(`categories.${a.category}`)}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={a.publishedAt}>{format.dateTime(new Date(a.publishedAt), { dateStyle: 'medium' })}</time>
          {a.sample && <span className="sample-badge">{tc('sample')}</span>}
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-white">
          <Link href={`/insights/${a.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {a.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mist">{a.excerpt}</p>
        <p className="mt-auto pt-5 text-xs text-mist">
          {t('readTime', { minutes: a.readMinutes })}
          {a.disciplines.length > 0 && <> · {a.disciplines.map((c) => tr(disciplineByCode[c]?.name, locale)).join(', ')}</>}
        </p>
      </div>
    </article>
  )
}
