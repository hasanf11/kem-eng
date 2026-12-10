import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getFormatter, getTranslations } from 'next-intl/server'
import { CookieSettingsButton } from '@/components/consent/CookieBanner'
import { ArticleBody } from '@/components/insights/ArticleBody'
import { buttonClass } from '@/components/ui/Button'
import { Link } from '@/i18n/navigation'
import { resolveLocale } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getLegalPage } from '@/lib/content/legal'
import { isLegalPage } from '@/lib/legal/types'
import { pageMetadata } from '@/lib/metadata'
import { legalNav } from '@/lib/nav'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string; page: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page } = await params
  if (!isLegalPage(page)) return {}
  const doc = await getLegalPage(page, locale as Locale)
  return pageMetadata({ locale: locale as Locale, path: `/legal/${page}`, title: doc.title, description: doc.summary })
}

export default async function LegalPageView({ params }: Props) {
  const { page } = await params
  const locale = await resolveLocale(params)
  if (!isLegalPage(page)) notFound()
  const [doc, t, format] = await Promise.all([getLegalPage(page, locale), getTranslations('legal'), getFormatter()])

  return (
    <article>
      <header className="relative isolate overflow-hidden pb-10 pt-32 sm:pt-40">
        <div className="grid-bg absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="container-kem">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1 className="heading-lg mt-4 max-w-3xl text-white">{doc.title}</h1>
          {doc.summary && <p className="lead mt-5 max-w-3xl">{doc.summary}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-mist">
            {doc.template ? (
              <span className="sample-badge">{t('template')}</span>
            ) : (
              doc.updatedAt && <span>{t('updated', { date: format.dateTime(new Date(doc.updatedAt), { dateStyle: 'long' }) })}</span>
            )}
          </div>
        </div>
      </header>
      <div className="container-kem grid gap-12 pb-24 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ArticleBody body={doc.body} locale={locale} />
          {page === 'cookies' && (
            <CookieSettingsButton className={buttonClass('primary', 'mt-8')} />
          )}
        </div>
        <aside className="lg:col-span-4">
          <nav aria-label={t('nav')} className="rounded-3xl border border-line bg-ink p-6 lg:sticky lg:top-28">
            <h2 className="text-sm font-semibold text-white">{t('nav')}</h2>
            <ul className="mt-4 space-y-1">
              {legalNav.map((item) => {
                const current = item.href === `/legal/${page}`
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-current={current ? 'page' : undefined}
                      className={`block rounded-xl px-3 py-2 text-sm transition ${current ? 'bg-teal/15 text-white' : 'text-mist hover:bg-white/5 hover:text-white'}`}
                    >
                      {t(`pages.${item.key}`)}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </aside>
      </div>
    </article>
  )
}
