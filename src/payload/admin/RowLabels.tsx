'use client'

import { getTranslation } from '@payloadcms/translations'
import { useRowLabel, useTranslation } from '@payloadcms/ui'
import { labels } from '../labels'

const text = (value: string, lang: string) => {
  const word = value.charAt(0).toUpperCase() + value.slice(1).replace(/([A-Z])/g, ' $1').toLowerCase()
  return labels[word]?.[lang as 'ar' | 'fr'] ?? word
}

/** Closed project phase: its name, status and progress. */
export function PhaseRowLabel() {
  const { data, rowNumber } = useRowLabel<{ phase?: string; status?: string; progress?: number }>()
  const { i18n } = useTranslation()
  return (
    <span className="kem-row">
      <strong>{data?.phase ? text(data.phase, i18n.language) : (rowNumber ?? 0) + 1}</strong>
      {data?.status && <span className={`kem-pill kem-pill--${data.status === 'done' ? 'green' : data.status === 'active' ? 'teal' : 'slate'}`}>{text(data.status, i18n.language)}</span>}
      <span className="kem-muted">{data?.progress ?? 0}%</span>
    </span>
  )
}

/** Closed row showing its own text. */
export function TextRowLabel({ fallback }: { fallback?: Record<string, string> }) {
  const { data, rowNumber } = useRowLabel<{ label?: string; name?: string; email?: string; text?: string }>()
  const { i18n } = useTranslation()
  const own = data?.label || data?.name || data?.email || data?.text
  return <span className="kem-row">{own ? own.slice(0, 90) : `${fallback ? getTranslation(fallback, i18n) : ''} ${(rowNumber ?? 0) + 1}`}</span>
}
