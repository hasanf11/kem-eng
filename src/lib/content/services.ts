import 'server-only'
import { disciplineDetails } from '@/content/disciplineDetails'
import { type Discipline, type DisciplineCode, disciplines, type SystemItem, systems } from '@/content/disciplines'

/** Disciplines and systems shown on the site. */
export async function getDisciplines(): Promise<Discipline[]> {
  return disciplines
}

export async function getDiscipline(slug: string) {
  const d = disciplines.find((x) => x.slug === slug)
  if (!d) return null
  return { ...d, detail: disciplineDetails[d.code], systems: systems.filter((s) => s.discipline === d.code) }
}

export async function getSystems(code?: DisciplineCode): Promise<SystemItem[]> {
  return code ? systems.filter((s) => s.discipline === code) : systems
}

export async function getSystem(disciplineSlug: string, systemSlug: string) {
  const d = disciplines.find((x) => x.slug === disciplineSlug)
  const s = systems.find((x) => x.slug === systemSlug && x.discipline === d?.code)
  if (!d || !s) return null
  const { systemDetails } = await import('@/content/systemDetails')
  const siblings = systems.filter((x) => x.discipline === d.code)
  return { discipline: d, system: s, detail: systemDetails[s.code], siblings }
}
