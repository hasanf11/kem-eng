import { type ShowcaseKind, showcase, showcaseImages } from '@/content/showcase'
import { tr } from '@/content/types'
import type { ShowcaseItem } from '@/components/projects/ProjectsShowcase'

/** Project tiles in the page language, ready for the showcase component. */
export function showcaseItems(locale: string, kindLabel: (kind: ShowcaseKind) => string, viewLabel: (name: string, n: number) => string, slugs?: string[]): ShowcaseItem[] {
  const list = slugs ? slugs.map((s) => showcase.find((p) => p.slug === s)!).filter(Boolean) : showcase
  return list.map((p) => {
    const name = tr(p.name, locale)
    return {
      slug: p.slug,
      name,
      kind: kindLabel(p.kind),
      built: !!p.built,
      images: showcaseImages(p).map((url, i) => ({ url, alt: viewLabel(name, i + 1) })),
    }
  })
}
