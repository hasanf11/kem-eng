import { getTranslations } from 'next-intl/server'
import { HomeExperience } from '@/components/experience/HomeExperience'
import { StatsBand } from '@/components/home/StatsBand'
import { buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import { site, whatsappUrl } from '@/lib/site'

export default async function HomePage({ params }: LocaleParams) {
  await resolveLocale(params)
  const t = await getTranslations('home')

  const actions = (
    <div className="flex flex-wrap gap-3">
      <a href={`mailto:${site.email}`} className={buttonClass('primary')}>
        {t('ctaPrimary')} <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
      </a>
      <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={buttonClass('outline')}>
        <Icon name="whatsapp" className="h-4 w-4" /> {t('ctaSecondary')}
      </a>
    </div>
  )

  const staticHero = (
    <section className="relative isolate flex min-h-dvh items-end overflow-hidden pb-20 pt-32">
      <div className="grid-bg absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="absolute -top-40 left-1/2 -z-10 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-teal/25 blur-[140px]" />
      <div className="container-kem">
        <p className="eyebrow">{t('eyebrow')}</p>
        <h1 className="heading-xl mt-6 max-w-4xl text-gradient">{t('title')}</h1>
        <p className="lead mt-6 max-w-2xl">{t('lead')}</p>
        <div className="mt-10">{actions}</div>
      </div>
    </section>
  )

  return (
    <>
      <HomeExperience fallback={staticHero} finale={actions} />
      <section id="after-experience" className="relative py-24">
        <div className="container-kem">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 className="heading-lg mt-4 max-w-3xl">{t('title')}</h2>
          <p className="lead mt-5 max-w-2xl">{t('lead')}</p>
          <div className="mt-12">
            <StatsBand />
          </div>
        </div>
      </section>
    </>
  )
}
