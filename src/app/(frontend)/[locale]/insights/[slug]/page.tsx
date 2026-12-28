import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getFormatter, getTranslations } from 'next-intl/server'
import { ArticleBody } from '@/components/insights/ArticleBody'
import { InsightCard } from '@/components/insights/InsightCard'
import { JsonLd } from '@/components/seo/JsonLd'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { PictureLoader } from '@/components/ui/PictureLoader'
import { disciplineByCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { getPathname, Link } from '@/i18n/navigation'
import { resolveLocale } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { getInsight, getInsights, summarize } from '@/lib/content/insights'
import { pageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const a = await getInsight(slug, locale as Locale)
  if (!a) return {}
  return pageMetadata({ locale: locale as Locale, path: `/insights/${a.slug}`, title: a.title, description: a.excerpt, image: a.cover?.url, noindex: a.sample })
}

export default async function InsightPage({ params }: Props) {
  const { slug } = await params
  const locale = await resolveLocale(params)
  const all = await getInsights(locale)
  const a = all.find((x) => x.slug === slug)
  if (!a) notFound()
  const [t, tc, format] = await Promise.all([getTranslations('insights'), getTranslations('common'), getFormatter()])

  const related = all
    .filter((x) => x.slug !== a.slug)
    .map((x) => ({ x, score: (x.category === a.category ? 1 : 0) + x.disciplines.filter((d) => a.disciplines.includes(d)).length * 2 }))
    .sort((p, q) => q.score - p.score)
    .slice(0, 3)
    .map((r) => summarize(r.x))

  return (
    <>
      {(a.cover || related.some((r) => r.cover)) && <PictureLoader />}
      {!a.sample && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: a.title,
            description: a.excerpt,
            datePublished: a.publishedAt,
            inLanguage: locale,
            image: a.cover?.url,
            author: { '@type': 'Organization', name: a.author },
            publisher: { '@type': 'Organization', name: site.name, url: site.url },
            mainEntityOfPage: site.url + getPathname({ locale, href: `/insights/${a.slug}` }),
          }}
        />
      )}
      <article>
        <header className="relative isolate overflow-hidden pb-10 pt-32 sm:pt-40">
          <div className="grid-bg absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
          <div className="container-kem max-w-3xl">
            <nav aria-label={t('breadcrumb')} className="flex items-center gap-2 text-xs text-mist">
              <Link href="/insights" className="tap hover:text-white">{t('eyebrow')}</Link>
              <span aria-hidden="true">/</span>
              <span className="text-white">{t(`categories.${a.category}`)}</span>
            </nav>
            <h1 className="heading-lg mt-6 text-white">{a.title}</h1>
            <p className="lead mt-5">{a.excerpt}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-mist">
              <span>{a.author}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={a.publishedAt}>{format.dateTime(new Date(a.publishedAt), { dateStyle: 'long' })}</time>
              <span aria-hidden="true">·</span>
              <span>{t('readTime', { minutes: a.readMinutes })}</span>
              {a.sample && <span className="sample-badge">{tc('sample')}</span>}
            </div>
            {a.disciplines.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {a.disciplines.map((c) => {
                  const d = disciplineByCode[c]
                  return d ? (
                    <li key={c}>
                      <Link href={`/services/${d.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs text-mist hover:border-white/30 hover:text-white">
                        <span className="h-2 w-2 rounded-full" style={{ background: d.color }} aria-hidden="true" />
                        {tr(d.name, locale)}
                      </Link>
                    </li>
                  ) : null
                })}
              </ul>
            )}
          </div>
        </header>
        {a.cover && (
          <div className="container-kem max-w-4xl">
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-line">
              <Image src={a.cover.url} alt={a.cover.alt} fill priority sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
            </div>
          </div>
        )}
        <div className={`container-kem max-w-3xl pb-16 ${a.cover ? 'pt-12' : 'pt-4'}`}>
          <ArticleBody body={a.body} locale={locale} />
          <aside className="mt-14 flex flex-col items-start gap-4 rounded-3xl border border-line bg-ink p-8 sm:flex-row sm:items-center">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-teal/15 text-teal-bright">
              <Icon name="sparkle" className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <h2 className="font-display text-lg font-semibold text-white">{t('cta.title')}</h2>
              <p className="mt-1 text-sm text-mist">{t('cta.text')}</p>
            </div>
            <ButtonLink href="/start-project">{t('cta.button')}</ButtonLink>
          </aside>
        </div>
      </article>
      {related.length > 0 && (
        <section className="container-kem pb-24" aria-labelledby="related-insights">
          <h2 id="related-insights" className="heading-md text-white">{t('related')}</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <li key={r.id}>
                <InsightCard insight={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
