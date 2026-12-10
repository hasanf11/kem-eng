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
