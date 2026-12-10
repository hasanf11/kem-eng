import type { ArticleBlock } from '@/lib/insights/types'

/** The legal pages, in the order they are listed. */
export const legalPages = ['terms', 'privacy', 'cookies', 'disclaimer', 'upload-terms'] as const
export type LegalPage = (typeof legalPages)[number]

export const isLegalPage = (v: string): v is LegalPage => (legalPages as readonly string[]).includes(v)

/** Built-in text of a legal page. `{email}` is replaced with KEM's contact email. */
export type LegalDoc = { title: string; summary: string; blocks: ArticleBlock[] }
export type LegalSet = Record<LegalPage, LegalDoc>
