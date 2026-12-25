import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { ProjectCover } from '@/components/projects/ProjectCover'
import { ProjectGallery } from '@/components/projects/ProjectGallery'
import { ProjectVideo } from '@/components/projects/ProjectVideo'
import { statusStyles } from '@/components/projects/statusStyles'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { PictureLoader } from '@/components/ui/PictureLoader'
import { disciplineByCode } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { resolveLocale } from '@/i18n/params'
import type { Locale } from '@/i18n/routing'
import { cn } from '@/lib/cn'
import { placeOf } from '@/content/projects'
import { getProject, getProjects } from '@/lib/content/projects'
import { pageMetadata } from '@/lib/metadata'
import { caseStudyLive } from '@/lib/nav'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const p = await getProject(slug, locale as Locale)
  if (!p) return {}
  return pageMetadata({ locale: locale as Locale, path: `/projects/${p.slug}`, title: tr(p.title, locale), description: tr(p.summary, locale), image: p.cover?.url, noindex: p.sample })
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const locale = await resolveLocale(params)
  const all = await getProjects(locale)
  const p = all.find((x) => x.slug === slug)
  if (!p) notFound()
  const t = await getTranslations()
  const title = tr(p.title, locale)
  const fmt = new Intl.NumberFormat(locale)

  const facts = [
    { label: t('projects.detail.location'), value: placeOf(p, locale) },
    { label: t('projects.detail.sector'), value: t(`calc.types.${p.sector}`) },
    p.year ? { label: t('projects.detail.year'), value: String(p.year) } : null,
    p.areaM2 ? { label: t('projects.detail.area'), value: t('projects.detail.areaValue', { area: fmt.format(p.areaM2) }) } : null,
    p.floors ? { label: t('projects.detail.floors'), value: fmt.format(p.floors) } : null,
  ].filter((x): x is { label: string; value: string } => !!x)

  const related = all
    .filter((x) => x.slug !== p.slug)
    .map((x) => ({ x, score: (x.sector === p.sector ? 2 : 0) + (x.region === p.region ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => r.x)

  const cover = p.cover
  // One picture, already shown at the top, needs no gallery.
  const gallery = p.gallery.length === 1 && p.gallery[0].url === cover?.url ? [] : p.gallery
  const ratio = cover?.width && cover.height ? cover.width / cover.height : 4 / 3
  const summary = tr(p.summary, locale)
  // The overview only appears when it says more than the introduction above it.
  const story = p.description.map((para) => tr(para, locale)).filter((text) => text !== summary)
  const role = p.services.length === 1 ? tr(p.services[0], locale) : null
  const cells = [...facts, ...(role ? [{ label: t('projects.detail.services'), value: role }] : []), { label: t('projects.status.label'), value: t(`projects.status.${p.status}`) }]
  const hasOverview = story.length > 0 || p.highlights.length > 0 || p.services.length > 1
  const besideVideo = !!p.videoUrl && !!p.videoPortrait && gallery.length > 0

  return (
    <>
      {(p.cover || gallery.length > 0 || p.videoPoster || related.some((r) => r.cover)) && <PictureLoader />}
      <section className="relative isolate overflow-hidden pb-10 pt-32 sm:pt-36">
        <div className="grid-bg absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="container-kem">
          <nav aria-label={t('services.breadcrumb')} className="flex items-center gap-2 text-xs text-mist">
            <Link href="/projects" className="py-1 hover:text-white">
              {t('nav.projects')}
            </Link>
            <span>/</span>
            <span className="truncate text-white">{title}</span>
          </nav>
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', statusStyles[p.status])}>{t(`projects.status.${p.status}`)}</span>
                {p.sample && <span className="sample-badge">{t('common.sample')}</span>}
                {p.earlier && <span className="rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-mist">{t('projects.earlier')}</span>}
              </div>
              <h1 className="heading-xl mt-5 break-words text-white lg:text-[clamp(2.5rem,4vw,3.75rem)]">{title}</h1>
              <p className="lead mt-6 max-w-xl">{summary}</p>
              {p.earlier && <p className="mt-4 max-w-xl text-sm text-mist">{t('projects.detail.earlierText')}</p>}
              {caseStudyLive(p.caseStudy) && (
                <ButtonLink href={`/projects/${p.slug}/3d`} className="mt-8">
                  {t('projects.detail.explore3d')}
                </ButtonLink>
              )}
            </div>
            {cover ? (
              // The frame takes the picture's own shape, so the whole building is always visible.
              <div
                className="relative mx-auto w-full overflow-hidden rounded-[var(--radius-card)] border border-line lg:me-0"
                style={{ aspectRatio: ratio, maxWidth: `calc(min(68svh, 38rem) * ${ratio.toFixed(4)})` }}
              >
                <Image src={cover.url} alt={cover.alt || title} fill priority sizes="(min-width: 1024px) 600px, 100vw" className={cover.width ? 'object-cover' : 'object-contain'} />
              </div>
            ) : (
              <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] border border-line">
                <ProjectCover seed={p.slug} sector={p.sector} disciplines={p.disciplines} className="h-full w-full" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-kem">
        <dl className="flex flex-wrap gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line">
          {cells.map((f) => (
            <div key={f.label} className="min-w-0 flex-[1_1_9rem] bg-ink p-5 sm:flex-[1_1_11rem]">
              <dt className="text-xs uppercase tracking-[0.15em] text-mist">{f.label}</dt>
              <dd className="mt-2 font-display text-base font-semibold text-white sm:text-lg">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {hasOverview && (
        <section className={cn('container-kem mt-16 grid gap-12', p.services.length > 1 && 'lg:grid-cols-[1.6fr_1fr]')}>
          <div>
            <h2 className="heading-md">{t('projects.detail.overview')}</h2>
            <div className="mt-6 grid max-w-3xl gap-5 text-lg leading-relaxed text-paper/90">
              {(story.length ? story : [summary]).map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>
            {p.highlights.length > 0 && (
              <ul className="mt-10 grid gap-3 sm:grid-cols-3">
                {p.highlights.map((h) => (
                  <li key={h.label.en} className="card p-5">
                    <p className="font-display text-2xl font-semibold text-teal-bright" dir="ltr">
                      {h.value}
                    </p>
                    <p className="mt-1 text-sm text-mist">{tr(h.label, locale)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {p.services.length > 1 && (
            <aside className="card self-start p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-mist">{t('projects.detail.services')}</h2>
              <ul className="mt-4 grid gap-2 text-sm text-white">
                {p.services.map((s) => (
                  <li key={s.en} className="flex items-center gap-2">
                    <Icon name="check" className="h-4 w-4 text-teal-bright" /> {tr(s, locale)}
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </section>
      )}

      {p.disciplines.length > 0 && (
        <section className="container-kem mt-14">
          <h2 className="heading-md">{t('projects.detail.disciplines')}</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {p.disciplines.map((c) => {
              const d = disciplineByCode[c]
              return (
                <li key={c} className="min-w-0 flex-[1_1_9.5rem] sm:flex-[1_1_12.5rem]">
                  <Link href={`/services/${d.slug}`} className="card flex h-full items-center gap-3 p-4 text-sm font-medium text-white transition hover:border-white/20 hover:bg-white/5">
                    <span className="disc-text w-9 shrink-0 rounded px-1.5 py-1 text-center font-mono text-[11px] font-bold" style={{ color: d.color, background: `${d.color}1f` }} dir="ltr">
                      {c}
                    </span>
                    {tr(d.name, locale)}
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {(p.videoUrl || gallery.length > 0) && (
        <div className={cn('container-kem mt-16 grid gap-16', besideVideo && 'md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-10')}>
          {p.videoUrl && (
            <section>
              <h2 className="heading-md">{t('projects.detail.video')}</h2>
              <div className="mt-6">
                <ProjectVideo url={p.videoUrl} title={title} poster={p.videoPoster} portrait={p.videoPortrait} />
              </div>
            </section>
          )}
          {gallery.length > 0 && (
            <section>
              <h2 className="heading-md">{t('projects.detail.gallery')}</h2>
              <div className="mt-6">
                <ProjectGallery images={gallery} title={title} narrow={besideVideo} />
              </div>
            </section>
          )}
        </div>
      )}

      <section className="container-kem mt-20">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-[linear-gradient(120deg,rgba(31,163,179,0.25),transparent_60%)] p-8 sm:p-12">
          <h2 className="heading-md max-w-2xl">{t('projects.detail.ctaTitle')}</h2>
          <p className="mt-3 max-w-xl text-mist">{t('projects.detail.ctaText')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/start-project">{t('nav.startProject')}</ButtonLink>
            <ButtonLink href="/projects" variant="outline">
              {t('projects.detail.allProjects')}
            </ButtonLink>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-kem mt-20">
          <h2 className="heading-md">{t('projects.detail.related')}</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <ProjectCard project={r} href={`/projects/${r.slug}`} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
