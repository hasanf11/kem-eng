import type { Locale } from '@/i18n/routing'

/** Text stored in every site language. Missing translations fall back to English. */
export type LocalizedText = { en: string; ar?: string; fr?: string }

/**
 * Translations of the site content, keyed by the English text (see src/content/i18n).
 * The server registers all languages; the browser receives only the language of the page.
 */
const dictionaries: Partial<Record<string, Record<string, string>>> = {}

export function registerContentDictionary(locale: string, dict: Record<string, string>) {
  dictionaries[locale] = dict
}

export function tr(text: LocalizedText | undefined, locale: Locale | string): string {
  if (!text) return ''
  return (text as Record<string, string | undefined>)[locale] || dictionaries[locale]?.[text.en] || text.en
}
