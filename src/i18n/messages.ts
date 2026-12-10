import en from '../../messages/en.json'
import type { Locale } from './routing'

type Messages = Record<string, unknown>

function isObject(value: unknown): value is Messages {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Missing keys in a translation fall back to English. */
export function mergeMessages(base: Messages, override: Messages): Messages {
  const out: Messages = { ...base }
  for (const [key, value] of Object.entries(override)) {
    out[key] = isObject(value) && isObject(base[key]) ? mergeMessages(base[key] as Messages, value) : value
  }
  return out
}

export async function loadMessages(locale: Locale): Promise<typeof en> {
  if (locale === 'en') return en
  return mergeMessages(en as Messages, (await import(`../../messages/${locale}.json`)).default as Messages) as typeof en
}
