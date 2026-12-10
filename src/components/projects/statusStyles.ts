import type { Project } from '@/content/projects'

export const statusStyles: Record<Project['status'], string> = {
  completed: 'bg-emerald-500/15 text-emerald-300',
  construction: 'bg-amber-400/15 text-amber-200',
  design: 'bg-sky-400/15 text-sky-200',
}
