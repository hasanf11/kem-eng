'use client'

import { useLocale } from 'next-intl'
import { useCallback, useState } from 'react'
import { useRouter } from '@/i18n/navigation'

export type SubmitState = 'idle' | 'sending' | 'error'

/** Posts a form to the site's form endpoint and moves to the thank-you page. */
export function useSubmit(type: string) {
  const locale = useLocale()
  const router = useRouter()
  const [state, setState] = useState<SubmitState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)

  const submit = useCallback(
    async (data: Record<string, unknown>) => {
      setState('sending')
      setError(null)
      try {
        const res = await fetch(`/api/forms/${type}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, locale }),
        })
        const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; id?: string | number }
        if (!res.ok || !json.ok) throw new Error(json.error || 'server')
        router.push({ pathname: '/thank-you', query: { type, ...(json.id ? { ref: String(json.id) } : {}) } })
      } catch (e) {
        setState('error')
        setError(e instanceof Error ? e.message : 'server')
        setResetKey((k) => k + 1)
      }
    },
    [type, locale, router],
  )

  return { submit, state, error, resetKey }
}
