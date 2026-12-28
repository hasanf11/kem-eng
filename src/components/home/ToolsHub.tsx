import { getLocale, getTranslations } from 'next-intl/server'
import { Icon } from '@/components/ui/Icon'
import { disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { getRates } from '@/lib/calculators/getRates'
import { requestServices } from '@/lib/services'
import { whatsappUrl } from '@/lib/site'
import { getSite } from '@/lib/server/siteSettings'
import { QuickEstimate } from './QuickEstimate'
import { StatsBand } from './StatsBand'
import { TrustStrip } from './TrustStrip'
import SpotlightCard from '@/components/reactbits/SpotlightCard'
import { RevealHeading } from '@/components/motion/RevealHeading'

export async function ToolsHub() {
  const site = await getSite()
  const t = await getTranslations()
  const locale = await getLocale()
  const { rates, sample } = await getRates()

  return (
    <section id="after-experience" className="relative scroll-mt-20 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-bright/40 to-transparent" />
      <div className="container-kem">
        <StatsBand />

        <div className="mt-24 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">{t('hub.eyebrow')}</p>
            <RevealHeading text={t('hub.title')} className="heading-lg mt-4" />
            <p className="lead mt-5">{t('hub.lead')}</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {disciplines.map((d) => (
                <li key={d.code}>
                  <Link href={`/services/${d.slug}`} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-paper/90 transition pointer-coarse:py-2.5 hover:border-white/30 hover:text-white">
                    <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                    <span className="disc-text font-mono font-bold" style={{ color: d.color }} dir="ltr">
                      {d.code}
                    </span>
                    {tr(d.name, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-mist">
              {t('hub.quickNote')} {sample && <span className="sample-badge">{t('calc.sampleRates')}</span>}
            </p>
            <QuickEstimate
              rates={rates}
              fullCalcLinks={{
                fee: (
                  <Link href="/tools/design-fee-calculator" className="text-sm font-semibold text-teal-soft hover:text-white">
                    {t('hub.fullCalc')} →
                  </Link>
                ),
                cost: (
                  <Link href="/tools/construction-cost-calculator" className="text-sm font-semibold text-teal-soft hover:text-white">
                    {t('hub.fullCalc')} →
                  </Link>
                ),
              }}
            />
          </div>
        </div>

        <div className="mt-24">
          <RevealHeading as="h3" text={t('hub.services.title')} className="heading-md" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {requestServices.map((s) => {
              const content = (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal/15 text-teal-bright transition group-hover:bg-teal group-hover:text-on-teal">
                    <Icon name={s.icon} />
                  </span>
                  <span className="mt-6 block font-display text-lg font-semibold text-white">{t(`hub.services.${s.key}.title`)}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-mist">{t(`hub.services.${s.key}.text`)}</span>
                  <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-teal-soft">
                    {t('hub.services.request')} <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </span>
                </>
              )
              const cls = 'relative block h-full p-6'
              return (
                <li key={s.key}>
                  <SpotlightCard className="group h-full transition duration-300 hover:-translate-y-1">
                  {s.href ? (
                    <Link href={s.href} className={cls}>
                      {content}
                    </Link>
                  ) : (
                    <a href={whatsappUrl(t(`hub.services.${s.key}.title`), site.whatsapp)} target="_blank" rel="noopener noreferrer" className={cls}>
                      {content}
                    </a>
                  )}
                  </SpotlightCard>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="mt-24">
          <TrustStrip />
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[var(--radius-card)] border border-line bg-gradient-to-r from-ink to-teal/10 p-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 text-teal-bright">
              <Icon name="lock" />
            </span>
            <div>
              <h3 className="font-display text-xl font-semibold text-white">{t('hub.portal.title')}</h3>
              <p className="mt-1 max-w-xl text-sm text-mist">{t('hub.portal.text')}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/portal/login" className="rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-on-teal transition hover:bg-teal-bright">
              {t('hub.portal.signIn')}
            </Link>
            <a href={`mailto:${site.email}?subject=${encodeURIComponent(t('hub.portal.title'))}`} className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-teal-bright">
              {t('hub.portal.access')}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
