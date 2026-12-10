import type { SystemItem } from '@/content/disciplines'
import { tr } from '@/content/types'

/** A system in a discipline list. Becomes a link once system pages exist. */
export function SystemLink({ system, color, locale }: { system: SystemItem; disciplineSlug: string; color: string; locale: string }) {
  return (
    <div className="card flex h-full items-center gap-4 p-4">
      <span className="shrink-0 rounded-lg px-2 py-1 font-mono text-xs font-bold" style={{ background: `${color}22`, color }} dir="ltr">
        {system.code}
      </span>
      <span className="text-sm font-medium text-white">{tr(system.name, locale)}</span>
    </div>
  )
}
