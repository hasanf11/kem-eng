import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'
import en from '../../messages/en.json'
import { routing } from './routing'

type Messages = Record<string, unknown>

function isObject(value: unknown): value is Messages {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Missing keys in a translation fall back to English. */
function mergeMessages(base: Messages, override: Messages): Messages {
  const out: Messages = { ...base }
  for (const [key, value] of Object.entries(override)) {
    out[key] = isObject(value) && isObject(base[key]) ? mergeMessages(base[key] as Messages, value) : value
  }
  return out
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  const messages =
    locale === 'en'
      ? en
      : mergeMessages(en as Messages, (await import(`../../messages/${locale}.json`)).default as Messages)
  return { locale, messages }
})
