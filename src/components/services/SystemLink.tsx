import type { SystemItem } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { Icon } from '@/components/ui/Icon'

export function SystemLink({ system, disciplineSlug, color, locale }: { system: SystemItem; disciplineSlug: string; color: string; locale: string }) {
  return (
    <Link href={`/services/${disciplineSlug}/${system.slug}`} className="card group flex h-full items-center gap-4 p-4 transition hover:border-white/20">
      <span className="disc-text shrink-0 rounded-lg px-2 py-1 font-mono text-xs font-bold" style={{ background: `${color}22`, color }} dir="ltr">
        {system.code}
      </span>
      <span className="flex-1 text-sm font-medium text-white">{tr(system.name, locale)}</span>
      <Icon name="arrow" className="h-4 w-4 text-mist transition group-hover:translate-x-1 group-hover:text-white rtl:rotate-180 rtl:group-hover:-translate-x-1" />
    </Link>
  )
}
