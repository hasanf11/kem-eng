import type { DisciplineCode } from '@/content/disciplines'

export const academyTopics = ['basics', 'design', 'site', 'codes', 'products', 'maintenance'] as const
export type AcademyTopic = (typeof academyTopics)[number]

export type Reel = {
  id: string
  /** Instagram shortcode and kind, from the public link. */
  code: string
  kind: 'reel' | 'p' | 'tv'
  title: string
  summary: string
  discipline: DisciplineCode
  topic: AcademyTopic
  cover: { url: string; alt: string } | null
  sample?: boolean
}

/** Reads a public Instagram reel or post link. Returns null for anything else (profiles, stories, other sites). */
export function parseInstagramUrl(input: string): { kind: Reel['kind']; code: string } | null {
  try {
    const u = new URL(input.trim())
    if (u.protocol !== 'https:' || !/^(www\.)?instagram\.com$/.test(u.hostname)) return null
    const m = u.pathname.match(/^\/(?:[A-Za-z0-9._]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]{5,40})\/?$/)
    if (!m) return null
    return { kind: m[1] === 'reels' ? 'reel' : (m[1] as Reel['kind']), code: m[2] }
  } catch {
    return null
  }
}

export const reelPageUrl = (r: Pick<Reel, 'kind' | 'code'>) => `https://www.instagram.com/${r.kind}/${r.code}/`
export const reelEmbedUrl = (r: Pick<Reel, 'kind' | 'code'>) => `https://www.instagram.com/${r.kind}/${r.code}/embed/`
