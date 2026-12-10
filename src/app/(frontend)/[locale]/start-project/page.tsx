import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { StartProjectForm } from '@/components/forms/StartProjectForm'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { pageMetadata } from '@/lib/metadata'
import { storageConfigured } from '@/lib/server/storage'
import { site, whatsappUrl } from '@/lib/site'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'startProject.meta' })
  return pageMetadata({ locale, path: '/start-project', title: t('title'), description: t('description') })
}

export default async function StartProjectPage({ params }: LocaleParams) {
  await resolveLocale(params)
  const t = await getTranslations()
  return (
    <>
      <PageHero eyebrow={t('startProject.eyebrow')} title={t('startProject.title')} lead={t('startProject.lead')} />
      <section className="container-kem grid gap-10 lg:grid-cols-12">
        <div className="card p-6 sm:p-10 lg:col-span-8">
          <StartProjectForm uploadsEnabled={storageConfigured()} />
        </div>
        <aside className="grid content-start gap-4 lg:col-span-4">
          <a
            href={whatsappUrl(t('startProject.title'))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-[var(--radius-card)] bg-[#128c4a] p-6 font-display text-lg font-semibold text-white hover:bg-[#0f7a40]"
          >
            <Icon name="whatsapp" className="h-6 w-6" /> {t('contact.whatsappCta')}
          </a>
          <div className="card p-6 text-sm text-mist">
            <p className="font-semibold text-white">{t('contact.person')}</p>
            <p className="mt-1">{site.contactPerson}</p>
            <a href={`mailto:${site.email}`} className="mt-4 flex items-center gap-2 text-white hover:text-teal-soft">
              <Icon name="mail" className="h-4 w-4 text-teal-bright" /> {site.email}
            </a>
          </div>
        </aside>
      </section>
    </>
  )
}
