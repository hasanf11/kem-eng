import { setRequestLocale } from 'next-intl/server'
import type { Locale } from './routing'

export type LocaleParams = { params: Promise<{ locale: string }> }

/** Reads the locale from route params and enables static rendering for it. */
export async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params
  setRequestLocale(locale as Locale)
  return locale as Locale
}
