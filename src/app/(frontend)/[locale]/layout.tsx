import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans_Arabic, Inter, Space_Grotesk } from 'next/font/google'
import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { ReactNode } from 'react'
import { Assistant } from '@/components/assistant/Assistant'
import { SiteAnalytics } from '@/components/analytics/SiteAnalytics'
import { CookieBanner } from '@/components/consent/CookieBanner'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { ContentDictionary } from '@/components/providers/ContentDictionary'
import { SiteProvider } from '@/components/providers/SiteProvider'
import { SmoothScroll } from '@/components/providers/SmoothScroll'
import { contentDictionary } from '@/content/i18n'
import { isRtl, routing, type Locale } from '@/i18n/routing'
import { buildSearchIndex } from '@/lib/content/searchIndex'
import { assistantShown } from '@/lib/assistant/budget'
import { getSite } from '@/lib/server/siteSettings'
import { isIndexable } from '@/lib/seo'
import { site } from '@/lib/site'
import { themeBootScript, themeColors } from '@/lib/themeConfig'
import '../globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

// Pages are rebuilt at least hourly, and straight away when site settings or rates change in the admin.
export const revalidate = 3600

export const viewport: Viewport = {
  themeColor: themeColors.light,
  colorScheme: 'light dark',
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale: locale as Locale, namespace: 'meta' })
  return {
    metadataBase: new URL(site.url),
    title: { default: t('title'), template: `%s · ${site.name}` },
    description: t('description'),
    openGraph: { siteName: site.name, type: 'website', locale },
    icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' } },
    ...(isIndexable() ? {} : { robots: { index: false, follow: false } }),
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'common' })
  const [details, showAssistant] = await Promise.all([getSite(), assistantShown()])
  const tn = await getTranslations({ locale, namespace: 'nav' })
  const dict = contentDictionary(locale)
  const searchIndex = buildSearchIndex(locale, [
    { title: tn('services'), href: '/services' },
    { title: tn('projects'), href: '/projects' },
    { title: tn('insights'), href: '/insights' },
    { title: tn('academy'), href: '/academy' },
    { title: tn('faq'), href: '/faq' },
    { title: tn('tenderEvaluation'), href: '/tools/tender-evaluation' },
    { title: tn('engineeringReport'), href: '/tools/independent-engineering-report' },
    { title: tn('submittalsApproval'), href: '/tools/submittals-approval' },
    { title: tn('about'), href: '/about' },
    { title: tn('startProject'), href: '/start-project' },
    { title: tn('careers'), href: '/careers' },
    { title: tn('feeCalculator'), href: '/tools/design-fee-calculator' },
    { title: tn('costCalculator'), href: '/tools/construction-cost-calculator' },
    { title: tn('checkDesign'), href: '/tools/check-my-design' },
    { title: tn('contact'), href: '/contact' },
  ])

  return (
    <html lang={locale} dir={isRtl(locale) ? 'rtl' : 'ltr'} data-theme="light" suppressHydrationWarning className={`${inter.variable} ${display.variable} ${arabic.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-teal focus:text-on-teal focus:px-4 focus:py-2">
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider>
          {dict && <ContentDictionary locale={locale} dict={dict} />}
          <SiteProvider value={details}>
          <SmoothScroll />
          <Header searchIndex={searchIndex} />
          <main id="main">{children}</main>
          <Footer />
          {showAssistant && <Assistant />}
          <CookieBanner />
          <SiteAnalytics />
          </SiteProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
