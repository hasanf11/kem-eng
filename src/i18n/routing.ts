import { defineRouting } from 'next-intl/routing'

export const locales = ['en', 'ar', 'fr'] as const
export type Locale = (typeof locales)[number]

/**
 * Languages offered in the language switcher.
 * A language is listed here once its translation is complete.
 */
export const publishedLocales: readonly Locale[] = ['en', 'ar', 'fr']

export const rtlLocales: readonly Locale[] = ['ar']

export const localeNames: Record<Locale, string> = {
  en: 'English',
  ar: 'العربية',
  fr: 'Français',
}

export const routing = defineRouting({
  locales,
  defaultLocale: 'en',
  localePrefix: 'as-needed',
})

export function isRtl(locale: string) {
  return (rtlLocales as readonly string[]).includes(locale)
}
