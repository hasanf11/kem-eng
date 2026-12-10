import { getTranslations } from 'next-intl/server'
import { getSite } from '@/lib/server/siteSettings'
import { TrustLoop } from './TrustLoop'

/** Partners and standards as two full-width rows, each with its label beside the strip. */
export async function TrustStrip() {
  const site = await getSite()
  const t = await getTranslations('hub.trust')
  const rows = [
    { key: 'partners' as const, items: site.partners, variant: 'partner' as const, direction: 'left' as const },
    { key: 'standards' as const, items: site.standards, variant: 'standard' as const, direction: 'right' as const },
  ]
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-ink/40">
      {rows.map((row) => (
        <div key={row.key} className="grid items-center gap-4 px-5 py-6 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8 md:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t(row.key)}</p>
          <div className="min-w-0">
            <TrustLoop items={row.items} label={t(row.key)} variant={row.variant} direction={row.direction} />
          </div>
        </div>
      ))}
    </div>
  )
}
