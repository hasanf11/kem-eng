import type { Locale } from '@/i18n/routing'

/** Text stored in every site language. Missing translations fall back to English. */
export type LocalizedText = { en: string; ar?: string; fr?: string }

export function tr(text: LocalizedText | undefined, locale: Locale | string): string {
  if (!text) return ''
  return (text as Record<string, string | undefined>)[locale] || text.en
}
