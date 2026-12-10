import type { FormType } from './schemas'
import { serviceForms, type ServiceFormKey } from './serviceForms'

/** One-line title for a request, used in the admin list and email subjects. */
export function summarize(type: FormType, f: Record<string, unknown>): string {
  const name = String(f.name ?? '').trim()
  const company = f.company ? ` (${String(f.company)})` : ''
  switch (type) {
    case 'contact':
      return `${name}${company}: ${String(f.topic ?? 'message')}`
    case 'start-project':
      return `${String(f.projectName || f.type)} · ${String(f.city || f.location)}${f.area ? ` · ${f.area} m²` : ''} · ${name}${company}`
    case 'careers':
      return `${name}: ${String(f.position)} (${String(f.experience)} yrs)`
    default: {
      const def = serviceForms[type as ServiceFormKey]
      return def ? `${def.code} · ${String(f[def.summaryField] ?? '')} · ${name}${company}` : `${name}${company}`
    }
  }
}
