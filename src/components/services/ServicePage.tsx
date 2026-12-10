import { getLocale, getTranslations } from 'next-intl/server'
import { ServiceRequestForm } from '@/components/forms/ServiceRequestForm'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { Link } from '@/i18n/navigation'
import type { ServiceFormKey } from '@/lib/forms/serviceForms'
import { storageConfigured } from '@/lib/server/storage'
import { requestServices, type ServiceKey } from '@/lib/services'
import { reviewCodeColors, reviewCodes } from '@/lib/submittals/codes'
import { whatsappUrl } from '@/lib/site'
import { getSite } from '@/lib/server/siteSettings'

/** Shared layout of the client service pages (C3 to C6): how it works, what you get, confidentiality and the request form. */
export async function ServicePage({ service }: { service: ServiceKey }) {
  const site = await getSite()
  const t = await getTranslations()
  await getLocale()
  const entry = requestServices.find((s) => s.key === service)!
  const page = (k: string) => `servicePages.${service}.${k}` as 'servicePages.checkDesign.title'
  const steps = t.raw(page('steps')) as { title: string; text: string }[]
  const deliverables = t.raw(page('deliverables')) as string[]
  const others = requestServices.filter((s) => s.key !== service)

  return (
    <>
      <PageHero
        eyebrow={
          <>
            <span className="me-3 rounded-full bg-teal px-2.5 py-1 font-mono text-[11px] text-on-teal" dir="ltr">
              {entry.code}
            </span>
            {t(page('eyebrow'))}
          </>
        }
        title={t(page('title'))}
        lead={t(page('lead'))}
      >
        <a href="#request" className="inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 text-sm font-semibold text-on-teal shadow-[0_0_40px_-10px_#1fa3b3] hover:bg-teal-bright">
          {t('servicePages.common.formTitle')} <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
        </a>
      </PageHero>

      <section className="container-kem">
        <h2 className="heading-md">{t('servicePages.common.how')}</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="card relative overflow-hidden p-6">
              <span className="font-mono text-sm text-teal-bright">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-display text-lg font-semibold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-kem mt-16 grid gap-6 lg:grid-cols-2">
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-white">{t('servicePages.common.deliverables')}</h2>
          <ul className="mt-5 grid gap-3">
            {deliverables.map((d) => (
              <li key={d} className="flex gap-3 text-paper/90">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-teal-bright" /> {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[var(--radius-card)] border border-teal-bright/25 bg-gradient-to-br from-teal/15 to-transparent p-6 sm:p-8">
          <h2 className="flex items-center gap-3 font-display text-xl font-semibold text-white">
            <Icon name="lock" className="h-5 w-5 text-teal-bright" /> {t('servicePages.common.confidential.title')}
          </h2>
          <ul className="mt-5 grid gap-3">
            {(t.raw('servicePages.common.confidential.points') as string[]).map((p) => (
              <li key={p} className="flex gap-3 text-sm leading-relaxed text-paper/90">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-bright" /> {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {service === 'submittals' && (
        <section className="container-kem mt-16">
          <h2 className="heading-md">{t('servicePages.submittals.codesTitle')}</h2>
          <p className="mt-3 max-w-2xl text-mist">{t('servicePages.submittals.codesLead')}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reviewCodes.map((c) => (
              <li key={c} className="card flex gap-4 p-6" style={{ borderColor: `${reviewCodeColors[c]}55` }}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-2xl font-bold text-on-color" style={{ background: reviewCodeColors[c] }}>
                  {c}
                </span>
                <div>
                  <h3 className="font-semibold text-white">{t(`servicePages.submittals.codes.${c}.name`)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-mist">{t(`servicePages.submittals.codes.${c}.text`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="request" className="container-kem mt-20 grid scroll-mt-24 gap-10 lg:grid-cols-12">
        <div className="card p-6 sm:p-10 lg:col-span-8">
          <h2 className="heading-md">{t('servicePages.common.formTitle')}</h2>
          <p className="mt-3 text-mist">{t('servicePages.common.formLead')}</p>
          <div className="mt-10">
            <ServiceRequestForm service={entry.form as ServiceFormKey} uploadsEnabled={storageConfigured()} />
          </div>
        </div>
        <aside className="grid content-start gap-4 lg:col-span-4">
          <a
            href={whatsappUrl(t(page('eyebrow')), site.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-[var(--radius-card)] bg-[#0f7a40] p-6 font-display text-lg font-semibold text-on-teal hover:bg-[#0b6634]"
          >
            <Icon name="whatsapp" className="h-6 w-6" /> {t('servicePages.common.questions')}
          </a>
          <div className="card p-6 text-sm text-mist">
            <p className="font-semibold text-white">{t('contact.person')}</p>
            <p className="mt-1">{site.contactPerson}</p>
            <a href={`mailto:${site.email}`} className="mt-4 flex items-center gap-2 text-white hover:text-teal-soft">
              <Icon name="mail" className="h-4 w-4 text-teal-bright" /> {site.email}
            </a>
          </div>
          <div className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('servicePages.common.otherServices')}</p>
            <ul className="mt-4 grid gap-2">
              {others.map((o) => (
                <li key={o.key}>
                  {o.href ? (
                    <Link href={o.href} className="flex items-center gap-3 text-sm text-white hover:text-teal-soft">
                      <span className="font-mono text-[11px] text-teal-bright">{o.code}</span> {t(`hub.services.${o.key}.title`)}
                    </Link>
                  ) : (
                    <a href={whatsappUrl(t(`hub.services.${o.key}.title`), site.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-white hover:text-teal-soft">
                      <span className="font-mono text-[11px] text-teal-bright">{o.code}</span> {t(`hub.services.${o.key}.title`)}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </>
  )
}
