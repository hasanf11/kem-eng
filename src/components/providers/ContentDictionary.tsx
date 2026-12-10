'use client'

import { registerContentDictionary } from '@/content/types'

/** Makes the page language's content translations available to tr() in the browser. */
export function ContentDictionary({ locale, dict }: { locale: string; dict: Record<string, string> }) {
  registerContentDictionary(locale, dict)
  return null
}
