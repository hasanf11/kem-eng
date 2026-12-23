'use client'

import { getTranslation } from '@payloadcms/translations'
import { useTranslation } from '@payloadcms/ui'
import type { DefaultCellComponentProps, SelectFieldClient } from 'payload'

/** Colour of a status pill. The text always says the status too. */
const tones: Record<string, string> = {
  new: 'teal', published: 'green', active: 'teal', returned: 'green', completed: 'green', done: 'green',
  review: 'amber', quoted: 'amber', underReview: 'amber', changed: 'amber', onHold: 'amber', construction: 'amber',
  progress: 'blue', submitted: 'blue', design: 'blue',
  A: 'green', B: 'green', C: 'amber', D: 'red',
}

/** A select value as a coloured pill in the lists. */
export function StatusCell({ cellData, field }: DefaultCellComponentProps<SelectFieldClient>) {
  const { i18n } = useTranslation()
  const value = typeof cellData === 'string' ? cellData : ''
  if (!value) return <span className="kem-muted">—</span>
  const option = field.options?.find((o) => (typeof o === 'string' ? o : o.value) === value)
  const label = !option || typeof option === 'string' ? value : getTranslation(option.label as string, i18n)
  return <span className={`kem-pill kem-pill--${tones[value] ?? 'slate'}`}>{label}</span>
}

const yes: Record<string, string> = { en: 'Yes', ar: 'نعم', fr: 'Oui' }

/** A tick for yes, a dash for no. */
export function YesCell({ cellData }: DefaultCellComponentProps) {
  const { i18n } = useTranslation()
  if (!cellData) return <span className="kem-muted">—</span>
  return (
    <span className="kem-yes" role="img" aria-label={yes[i18n.language] ?? yes.en}>
      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    </span>
  )
}
