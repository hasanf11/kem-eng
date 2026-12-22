import type { LocalizedText } from './types'

export type ShowcaseKind = 'residentialTower' | 'residential' | 'mixedUse' | 'tower' | 'commercial' | 'estate'

export type ShowcaseProject = {
  slug: string
  name: LocalizedText
  kind: ShowcaseKind
  /** True when the pictures include photos of the finished building, not only design images. */
  built?: boolean
  /** Number of pictures in public/projects/<slug>/, named 01.webp, 02.webp and so on. */
  count: number
  video?: { src: string; poster: string; portrait?: boolean }
}

/**
 * KEM's project pictures, stored in public/projects/<slug>/.
 * The first picture of each project is its cover.
 */
export const showcase: ShowcaseProject[] = [
  { slug: 'emilian', name: { en: 'Emilian Residence' }, kind: 'residential', count: 6 },
  {
    slug: 'iris',
    name: { en: 'Iris' },
    kind: 'residentialTower',
    built: true,
    count: 4,
    video: { src: '/projects/iris/flyover.mp4', poster: '/projects/iris/flyover-poster.webp', portrait: true },
  },
  {
    slug: 'euphoria',
    name: { en: 'Euphoria' },
    kind: 'mixedUse',
    count: 2,
    video: { src: '/projects/euphoria/film.mp4', poster: '/projects/euphoria/film-poster.webp', portrait: true },
  },
  { slug: 'beyond', name: { en: 'Beyond Residence' }, kind: 'residential', count: 5 },
  {
    slug: 'mixed-use-development',
    name: { en: 'Mixed-use development', ar: 'مشروع متعدد الاستخدامات', fr: 'Projet à usage mixte' },
    kind: 'mixedUse',
    count: 5,
  },
  { slug: 'aria', name: { en: 'Aria' }, kind: 'residential', count: 3 },
  {
    slug: 'private-estate',
    name: { en: 'Private estate', ar: 'مجمّع فلل خاص', fr: 'Domaine privé' },
    kind: 'estate',
    count: 8,
  },
  {
    slug: 'curved-balcony-tower',
    name: { en: 'Tower with curved balconies', ar: 'برج الشرفات المنحنية', fr: 'Tour aux balcons courbes' },
    kind: 'residentialTower',
    count: 7,
  },
  {
    slug: 'copper-tower',
    name: { en: 'Copper-clad tower', ar: 'البرج النحاسي', fr: 'Tour à façade cuivrée' },
    kind: 'tower',
    count: 3,
  },
  {
    slug: 'woven-facade-building',
    name: { en: 'Woven-facade building', ar: 'مبنى الواجهة المنسوجة', fr: 'Bâtiment à façade tressée' },
    kind: 'commercial',
    count: 2,
  },
]

export const showcaseImages = (p: ShowcaseProject) =>
  Array.from({ length: p.count }, (_, i) => `/projects/${p.slug}/${String(i + 1).padStart(2, '0')}.webp`)
