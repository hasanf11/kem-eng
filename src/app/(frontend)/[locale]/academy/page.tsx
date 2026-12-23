import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { AcademyLibrary } from '@/components/academy/AcademyLibrary'
import { Icon } from '@/components/ui/Icon'
import { PageHero } from '@/components/ui/PageHero'
import { PictureLoader } from '@/components/ui/PictureLoader'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getReels } from '@/lib/content/academy'
import { pageMetadata } from '@/lib/metadata'
import { getSite } from '@/lib/server/siteSettings'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'academy' })
  return pageMetadata({ locale, path: '/academy', title: t('meta.title'), description: t('meta.description') })
}

export default async function AcademyPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [t, reels, site] = await Promise.all([getTranslations('academy'), getReels(locale), getSite()])
  return (
    <>
      {reels.some((r) => r.cover) && <PictureLoader />}
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
      <section className="container-kem pb-24">
        <AcademyLibrary reels={reels} />
        <div className="mt-16 flex flex-col items-start gap-4 rounded-3xl border border-line bg-ink p-8 sm:flex-row sm:items-center">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-teal/15 text-teal-bright">
            <Icon name="instagram" className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <h2 className="font-display text-xl font-semibold text-white">{t('follow.title')}</h2>
            <p className="mt-1 text-sm text-mist">{t('follow.text')}</p>
          </div>
          <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-on-teal hover:bg-teal-bright">
            {t('follow.cta')}
          </a>
        </div>
      </section>
    </>
  )
}
