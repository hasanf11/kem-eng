import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { MapEmbed } from '@/components/contact/MapEmbed'
import { ContactForm } from '@/components/forms/ContactForm'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { pageMetadata } from '@/lib/metadata'
import { whatsappUrl } from '@/lib/site'
import { getSite } from '@/lib/server/siteSettings'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'contact.meta' })
  return pageMetadata({ locale, path: '/contact', title: t('title'), description: t('description') })
}

export default async function ContactPage({ params }: LocaleParams) {
  const site = await getSite()
  await resolveLocale(params)
  const t = await getTranslations()

  return (
    <>
      <PageHero eyebrow={t('contact.eyebrow')} title={t('contact.title')} lead={t('contact.lead')} />
      <section className="container-kem grid gap-10 lg:grid-cols-12">
        <div className="card p-6 sm:p-10 lg:col-span-7">
          <h2 className="heading-md">{t('contact.formTitle')}</h2>
          <div className="mt-8">
            <ContactForm />
          </div>
        </div>
        <aside className="grid content-start gap-6 lg:col-span-5">
          <a
            href={whatsappUrl(undefined, site.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-4 rounded-[var(--radius-card)] bg-[#0f7a40] p-6 text-on-teal transition hover:bg-[#0b6634]"
          >
            <span className="flex items-center gap-3 font-display text-lg font-semibold">
              <Icon name="whatsapp" className="h-6 w-6" /> {t('contact.whatsappCta')}
            </span>
            <Icon name="arrow" className="h-5 w-5 rtl:rotate-180" />
          </a>
          <div className="card p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('contact.direct')}</h2>
            <ul className="mt-4 space-y-4 text-sm">
              <li>
                <a href={`mailto:${site.email}`} className="flex items-center gap-3 text-white hover:text-teal-soft">
                  <Icon name="mail" className="h-5 w-5 text-teal-bright" /> {site.email}
                </a>
              </li>
              <li>
                <a href={`tel:${site.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 text-white hover:text-teal-soft" dir="ltr">
                  <Icon name="phone" className="h-5 w-5 text-teal-bright" /> {site.phone}
                </a>
              </li>
              <li className="flex items-center gap-3 text-white">
                <Icon name="pin" className="h-5 w-5 text-teal-bright" /> {site.address.line1}, {site.address.country}
              </li>
            </ul>
            <dl className="mt-6 grid gap-4 border-t border-line pt-6 text-sm">
              <div>
                <dt className="text-mist">{t('contact.person')}</dt>
                <dd className="mt-1 font-semibold text-white">{site.contactPerson}</dd>
              </div>
              <div>
                <dt className="text-mist">{t('contact.hours')}</dt>
                <dd className="mt-1 text-white">{t('contact.hoursValue')}</dd>
              </div>
            </dl>
          </div>
          <MapEmbed />
        </aside>
      </section>
    </>
  )
}
