import type { Metadata } from 'next'
import { getPathname } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'
import { site } from './site'

/** Page metadata with canonical and language alternates. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
}: {
  locale: Locale
  path: string
  title: string
  description?: string
  image?: string
}): Metadata {
  const languages: Record<string, string> = {}
  for (const l of routing.locales) languages[l] = site.url + getPathname({ locale: l, href: path })
  return {
    title,
    description,
    alternates: { canonical: languages[locale], languages: { ...languages, 'x-default': languages.en } },
    openGraph: { title, description, url: languages[locale], images: image ? [{ url: image }] : undefined },
  }
}
