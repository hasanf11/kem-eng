import type { FormType } from './schemas'

/** One-line title for a request, used in the admin list and email subjects. */
export function summarize(type: FormType, f: Record<string, unknown>): string {
  const name = String(f.name ?? '').trim()
  const company = f.company ? ` (${String(f.company)})` : ''
  switch (type) {
    case 'contact':
      return `${name}${company}: ${String(f.topic ?? 'message')}`
    default:
      return `${name}${company}`
  }
}
