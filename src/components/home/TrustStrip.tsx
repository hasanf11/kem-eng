import { getTranslations } from 'next-intl/server'
import { getSite } from '@/lib/server/siteSettings'

export async function TrustStrip() {
  const site = await getSite()
  const t = await getTranslations('hub.trust')
  return (
    <div className="grid gap-8 border-y border-line py-10 md:grid-cols-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('partners')}</p>
        <ul className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-4">
          {site.partners.map((p) => (
            <li key={p} className="font-display text-2xl font-semibold tracking-tight text-white/80" dir="ltr">
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('standards')}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {site.standards.map((s) => (
            <li key={s} className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold text-paper/90" dir="ltr">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
