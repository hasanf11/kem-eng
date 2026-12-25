import { getTranslations } from 'next-intl/server'
import { HomeExperience } from '@/components/experience/HomeExperience'
import { HomeFilm } from '@/components/home/HomeFilm'
import { HomeProjects } from '@/components/home/HomeProjects'
import { ToolsHub } from '@/components/home/ToolsHub'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink, buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { disciplines } from '@/content/disciplines'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import { whatsappUrl } from '@/lib/site'
import { getSite } from '@/lib/server/siteSettings'

export default async function HomePage({ params }: LocaleParams) {
  const site = await getSite()
  await resolveLocale(params)
  const t = await getTranslations('home')

  const actions = (
    <div className="flex flex-wrap gap-3">
      <ButtonLink href="/start-project">
        {t('ctaPrimary')} <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
      </ButtonLink>
      <a href={whatsappUrl(undefined, site.whatsapp)} target="_blank" rel="noopener noreferrer" className={buttonClass('outline')}>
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

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    url: site.url,
    logo: `${site.url}/brand/kem-logo.png`,
    email: site.email,
    telephone: site.phone,
    address: { '@type': 'PostalAddress', addressLocality: site.address.line1, addressCountry: site.address.country },
    areaServed: site.regions,
    knowsAbout: disciplines.map((d) => d.name.en),
    sameAs: [site.social.instagram, site.social.linkedin].filter(Boolean),
  }

  return (
    <>
      <JsonLd data={organization} />
      <HomeExperience fallback={staticHero} finale={actions} />
      <HomeFilm />
      <HomeProjects />
      <ToolsHub />
    </>
  )
}
