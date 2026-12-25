import type { LocalizedText } from './types'

export type ShowcaseKind = 'residentialTower' | 'residential' | 'mixedUse' | 'education' | 'estate' | 'villa'

export type ShowcaseProject = {
  slug: string
  name: LocalizedText
  kind: ShowcaseKind
  /** True when the pictures include photos of the finished building, not only design images. */
  built?: boolean
  /** Number of pictures in public/projects/<slug>/, named 01.webp, 02.webp and so on. */
  count: number
  /** `ratio` is the width of a portrait video divided by its height; landscape videos leave it out. */
  video?: { src: string; poster: string; ratio?: number }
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
    video: { src: '/projects/iris/flyover.mp4', poster: '/projects/iris/flyover-poster.webp', ratio: 9 / 16 },
  },
  {
    slug: 'euphoria',
    name: { en: 'Euphoria' },
    kind: 'mixedUse',
    count: 2,
    video: { src: '/projects/euphoria/film.mp4', poster: '/projects/euphoria/film-poster.webp', ratio: 9 / 16 },
  },
  {
    slug: 'kama',
    name: { en: 'Kama Mixed-Use Project' },
    kind: 'mixedUse',
    count: 11,
    video: { src: '/projects/kama/film.mp4', poster: '/projects/kama/film-poster.webp', ratio: 3 / 4 },
  },
  { slug: 'fayyad', name: { en: 'Fayyad Villa' }, kind: 'villa', built: true, count: 2 },
  { slug: 'mk', name: { en: 'MK Residence' }, kind: 'villa', count: 4 },
  { slug: 'beyond', name: { en: 'Beyond Residence' }, kind: 'residential', count: 5 },
  {
    slug: 'mixed-use-development',
    name: { en: 'Prestige Mixed-Use Project' },
    kind: 'mixedUse',
    count: 5,
  },
  { slug: 'safa', name: { en: 'Safa Villa' }, kind: 'villa', count: 1 },
  { slug: 'sbeity', name: { en: 'Sbeity Residence' }, kind: 'villa', count: 1 },
  { slug: 'aria', name: { en: 'Aria' }, kind: 'residential', count: 3 },
  {
    slug: 'private-estate',
    name: { en: 'MJC' },
    kind: 'estate',
    count: 8,
  },
  {
    slug: 'curved-balcony-tower',
    name: { en: 'Trivium Residential Building' },
    kind: 'residentialTower',
    count: 7,
  },
  {
    slug: 'copper-tower',
    name: { en: 'GKL Residence' },
    kind: 'residentialTower',
    count: 3,
  },
  {
    slug: 'woven-facade-building',
    name: { en: 'Fanaka University' },
    kind: 'education',
    count: 2,
  },
]

export const showcaseImages = (p: ShowcaseProject) =>
  Array.from({ length: p.count }, (_, i) => `/projects/${p.slug}/${String(i + 1).padStart(2, '0')}.webp`)
