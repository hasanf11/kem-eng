import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { LoginForm } from '@/components/portal/LoginForm'
import { Icon } from '@/components/ui/Icon'
import { redirect } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/params'
import { getPortalUser } from '@/lib/portal/server'
import { portalAuthConfigured } from '@/lib/portal/supabase'
import { getSite } from '@/lib/server/siteSettings'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as 'en', namespace: 'portal' })
  return { title: t('login.title') }
}

export default async function PortalLoginPage({ params }: LocaleParams) {
  const site = await getSite()
  const locale = await resolveLocale(params)
  if (await getPortalUser()) redirect({ href: '/portal', locale })
  const t = await getTranslations('portal')
  return (
    <div className="container-kem grid max-w-5xl gap-10 lg:grid-cols-2 lg:items-center">
      <div>
        <p className="eyebrow">{t('title')}</p>
        <h1 className="heading-lg mt-4">{t('login.title')}</h1>
        <p className="lead mt-5">{t('login.lead')}</p>
        <ul className="mt-8 grid gap-3 text-sm text-paper/90">
          {(t.raw('login.features') as string[]).map((f) => (
            <li key={f} className="flex gap-3">
              <Icon name="check" className="h-5 w-5 shrink-0 text-teal-bright" /> {f}
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-6 sm:p-8">
        {portalAuthConfigured() ? (
          <LoginForm />
        ) : (
          <p className="text-sm text-mist">{t('unavailable', { email: site.email })}</p>
        )}
        <p className="mt-6 border-t border-line pt-5 text-sm text-mist">
          {t.rich('login.noAccount', {
            link: (c) => (
              <a href={`mailto:${site.email}?subject=${encodeURIComponent(t('login.accessSubject'))}`} className="text-teal-soft underline hover:text-white">
                {c}
              </a>
            ),
          })}
        </p>
      </div>
    </div>
  )
}
