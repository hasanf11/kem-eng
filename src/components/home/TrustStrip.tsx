import { getTranslations } from 'next-intl/server'
import { getSite } from '@/lib/server/siteSettings'
import { TrustLoop } from './TrustLoop'

export async function TrustStrip() {
  const site = await getSite()
  const t = await getTranslations('hub.trust')
  return (
    <div className="grid gap-10 border-y border-line py-10 md:grid-cols-2 md:gap-12">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('partners')}</p>
        <div className="mt-5">
          <TrustLoop items={site.partners} label={t('partners')} variant="partner" />
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('standards')}</p>
        <div className="mt-5">
          <TrustLoop items={site.standards} label={t('standards')} variant="standard" direction="right" />
        </div>
      </div>
    </div>
  )
}
