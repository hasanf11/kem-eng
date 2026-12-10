import 'server-only'
import { registerContentDictionary } from '@/content/types'
import { contentAr } from './ar'

const all: Partial<Record<string, Record<string, string>>> = { ar: contentAr }
for (const [locale, dict] of Object.entries(all)) if (dict) registerContentDictionary(locale, dict)

/** The content translations for one language, sent to the browser with the page. */
export function contentDictionary(locale: string): Record<string, string> | null {
  return all[locale] ?? null
}
