import { getLocale, getTranslations } from 'next-intl/server'
import { disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { footerNav, legalNav } from '@/lib/nav'
import { CookieSettingsButton } from '../consent/CookieBanner'
import { creditUrl, whatsappUrl } from '@/lib/site'
import { getSite } from '@/lib/server/siteSettings'
import { Icon } from '../ui/Icon'
import { Logo } from './Logo'

export async function Footer() {
  const site = await getSite()
  const t = await getTranslations()
  const locale = await getLocale()
  const year = new Date().getFullYear()

  return (
    <footer data-theme="dark" className="relative mt-24 border-t border-white/5 bg-[#0a1118] text-paper">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_20rem_at_15%_0%,rgb(23_126_141/0.16),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-bright/60 to-transparent" />
      <div className="mx-auto w-full max-w-[100rem] px-5 sm:px-8 lg:px-12 xl:px-16 grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:gap-12 sm:py-16 lg:grid-cols-[repeat(4,auto)] lg:justify-between xl:grid-cols-[minmax(0,20rem)_repeat(4,auto)] lg:gap-x-10 lg:py-20 xl:gap-x-16">
        <div className="col-span-2 lg:col-span-4 xl:col-span-1">
          <Link href="/" aria-label="KEM Engineering" className="inline-block">
            <Logo variant="stacked" />
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-mist">{t('footer.tagline')}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-teal-bright lg:tracking-[0.1em]">{t('footer.regions')}</p>
        </div>

        {footerNav.map((group) => (
          <nav key={group.group} aria-label={t(`footer.${group.group}`)}>
            <h2 className="text-sm font-semibold text-white">{t(`footer.${group.group}`)}</h2>
            <ul className="mt-3 space-y-0.5 sm:mt-4 lg:mt-5 lg:space-y-1.5">
              {group.group === 'services'
                ? disciplines.map((d) => (
                    <li key={d.code}>
                      <Link href={`/services/${d.slug}`} className="flex items-center gap-2 py-1.5 text-sm text-mist transition hover:text-white">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: d.color }} />
                        {tr(d.name, locale)}
                      </Link>
                    </li>
                  ))
                : group.items.map((item) => (
                    <li key={item.key}>
                      <Link href={item.href} className="block py-1.5 text-sm text-mist transition hover:text-white">
                        {t(`nav.${item.key}`)}
                      </Link>
                    </li>
                  ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="text-sm font-semibold text-white">{t('footer.reach')}</h2>
          <ul className="mt-3 space-y-0.5 text-sm text-mist sm:mt-4 lg:mt-5 lg:space-y-1.5">
            <li>
              <a href={`mailto:${site.email}`} className="flex items-center gap-3 py-2 hover:text-white">
                <Icon name="mail" className="h-4 w-4 text-teal-bright" /> {site.email}
              </a>
            </li>
            <li>
              <a href={`tel:${site.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 py-2 hover:text-white">
                <Icon name="phone" className="h-4 w-4 text-teal-bright" /> <bdi dir="ltr">{site.phone}</bdi>
              </a>
            </li>
            <li>
              <a href={`tel:${site.secondOffice.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 py-2 hover:text-white">
                <Icon name="phone" className="h-4 w-4 text-teal-bright" /> <bdi dir="ltr">{site.secondOffice.phone}</bdi>
              </a>
            </li>
            <li>
              <a href={whatsappUrl(undefined, site.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-2 hover:text-white">
                <Icon name="whatsapp" className="h-4 w-4 text-teal-bright" /> {t('common.whatsapp')}
              </a>
            </li>
            <li className="flex items-center gap-3 py-2">
              <Icon name="pin" className="h-4 w-4 text-teal-bright" /> {t('footer.builtFor')}
            </li>
          </ul>
          <div className="mt-6 flex gap-3">
            <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="rounded-full border border-white/10 p-2.5 text-mist hover:border-teal-bright hover:text-white">
              <Icon name="linkedin" className="h-4 w-4" />
            </a>
            <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-full border border-white/10 p-2.5 text-mist hover:border-teal-bright hover:text-white">
              <Icon name="instagram" className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="mx-auto w-full max-w-[100rem] px-5 sm:px-8 lg:px-12 xl:px-16 flex flex-col items-start gap-3 py-6 lg:gap-4 lg:py-8 text-xs text-mist [[data-assistant]_&]:pb-24">
          <div className="flex w-full flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
            <p>{t('footer.rights', { year })}</p>
            <p>
              {t.rich('footer.credit', {
                link: (name) => (
                  <a href={creditUrl} target="_blank" rel="noopener" className="tap font-semibold text-paper underline-offset-4 transition hover:text-teal-bright hover:underline">
                    {name}
                  </a>
                ),
              })}
            </p>
          </div>
          <nav aria-label={t('legal.nav')} className="flex flex-wrap gap-x-4 gap-y-1 lg:gap-x-7 [&>*]:py-1">
            {legalNav.map((item) => (
              <Link key={item.key} href={item.href} className="hover:text-white">
                {t(`legal.short.${item.key}`)}
              </Link>
            ))}
            <CookieSettingsButton className="hover:text-white" />
          </nav>
          <p className="flex flex-wrap gap-x-4 gap-y-1 lg:gap-x-7">
            {site.standards.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  )
}
