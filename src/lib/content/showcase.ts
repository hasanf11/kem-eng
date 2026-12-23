import type { Slide } from '@/components/projects/PictureStrip'
import type { ShowcaseItem } from '@/components/projects/ProjectsShowcase'
import { projectOfPictures } from '@/content/kemProjects'
import type { Project } from '@/content/projects'
import { type ShowcaseKind, type ShowcaseProject, showcase, showcaseImages } from '@/content/showcase'
import { showcaseSizes } from '@/content/showcaseSizes'
import { tr } from '@/content/types'

/** The page of the project these pictures belong to, when it is published. */
function pageOf(p: ShowcaseProject, projects: Project[]) {
  const slug = projectOfPictures(p.slug)
  return slug && projects.some((x) => x.slug === slug) ? `/projects/${slug}` : undefined
}

/** Project tiles in the page language. Tiles link to the project pages found in `projects`; the others open their pictures. */
export function showcaseItems(locale: string, kindLabel: (kind: ShowcaseKind) => string, viewLabel: (name: string, n: number) => string, slugs: string[], projects: Project[]): ShowcaseItem[] {
  return slugs.flatMap((s) => {
    const p = showcase.find((x) => x.slug === s)
    if (!p) return []
    const name = tr(p.name, locale)
    return [
      {
        slug: p.slug,
        name,
        kind: kindLabel(p.kind),
        built: !!p.built,
        href: pageOf(p, projects),
        images: showcaseImages(p).map((url, i) => ({ url, alt: viewLabel(name, i + 1) })),
      },
    ]
  })
}

/** Slides for the picture row: views other than the covers already shown on the project cards, mixing the projects. */
export function pictureSlides(locale: string, viewLabel: (name: string, n: number) => string, projects: Project[]): Slide[] {
  const rounds: Slide[][] = [[], [], []]
  for (const p of showcase) {
    const name = tr(p.name, locale)
    const href = pageOf(p, projects)
    const images = showcaseImages(p).map((url, i) => {
      const size = showcaseSizes[p.slug]?.[i]
      return { url, alt: viewLabel(name, i + 1), width: size?.[0], height: size?.[1] }
    })
    if (!href) {
      rounds[2].push({ name, image: images[0], images })
      continue
    }
    const views = images.slice(1, 3).map((image): Slide => ({ name, image, href, images }))
    // Footage of a finished building opens the row and takes the place of its first picture.
    if (p.video && p.built) {
      rounds[0].unshift({ name, image: images[0], video: p.video, href, images })
      views.shift()
      views.forEach((v) => rounds[1].push(v))
    } else views.forEach((v, i) => rounds[i].push(v))
  }
  return rounds.flat()
}
