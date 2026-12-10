import type { DisciplineCode } from '@/content/disciplines'

export const insightCategories = ['guides', 'standards', 'costs', 'projects', 'news'] as const
export type InsightCategory = (typeof insightCategories)[number]

export const faqCategories = ['general', 'services', 'fees', 'process', 'tools', 'portal'] as const
export type FaqCategory = (typeof faqCategories)[number]

/** Simple article body used by the sample articles. Articles written in the admin use rich text. */
export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'quote'; text: string }

export type Insight = {
  id: string
  slug: string
  title: string
  excerpt: string
  category: InsightCategory
  disciplines: DisciplineCode[]
  /** ISO date. */
  publishedAt: string
  author: string
  readMinutes: number
  cover: { url: string; alt: string } | null
  /** Rich text from the admin (Lexical JSON) or the simple sample body. */
  body: { kind: 'rich'; value: unknown } | { kind: 'blocks'; value: ArticleBlock[] }
  sample?: boolean
}

export type InsightSummary = Omit<Insight, 'body'>

export type Faq = { id: string; question: string; answer: string; category: FaqCategory; sample?: boolean }

/** Words per minute used for the reading time. */
export const WORDS_PER_MINUTE = 220

export const readingMinutes = (words: number) => Math.max(1, Math.round(words / WORDS_PER_MINUTE))

export const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0)

export function blocksText(blocks: ArticleBlock[]): string {
  return blocks.map((b) => (b.type === 'ul' ? b.items.join(' ') : b.text)).join(' ')
}

/** Plain text from Lexical JSON, for reading time and search. */
export function lexicalText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const n = node as { text?: unknown; children?: unknown[]; root?: unknown }
  if (n.root) return lexicalText(n.root)
  const own = typeof n.text === 'string' ? n.text : ''
  const kids = Array.isArray(n.children) ? n.children.map(lexicalText).join(' ') : ''
  return `${own} ${kids}`.trim()
}
