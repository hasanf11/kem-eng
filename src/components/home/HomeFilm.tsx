import { getLocale, getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'
import { getProjects } from '@/lib/content/projects'
import { FilmStage } from './FilmStage'

const PROJECT = 'kama-mixed-use-project'

/** Home page film of one project, shown as an example of KEM's work while that project is published. */
export async function HomeFilm() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations('home.film')])
  const projects = await getProjects(locale as Locale)
  if (!projects.some((p) => p.slug === PROJECT)) return null
  return <FilmStage eyebrow={t('eyebrow')} title={t('title')} text={t('text')} cta={t('cta')} href={`/projects/${PROJECT}`} />
}
