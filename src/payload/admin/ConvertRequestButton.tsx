'use client'

import { Button, useTranslation } from '@payloadcms/ui'
import { useState } from 'react'

const copy: Record<string, { ask: string; busy: string; create: string; failed: string }> = {
  en: { ask: 'Create a client and a client project from this request?', busy: 'Creating…', create: 'Create client and project', failed: 'Could not create the project.' },
  ar: { ask: 'هل تريد إنشاء عميل ومشروع من هذا الطلب؟', busy: 'جارٍ الإنشاء…', create: 'إنشاء عميل ومشروع', failed: 'تعذّر إنشاء المشروع.' },
  fr: { ask: 'Créer un client et un projet client à partir de cette demande ?', busy: 'Création…', create: 'Créer le client et le projet', failed: 'Le projet n’a pas pu être créé.' },
}

/** Creates the client company and its portal project from a request, then opens the project. */
export function ConvertRequestButton({ id }: { id: string }) {
  const { i18n } = useTranslation()
  const c = copy[i18n.language] ?? copy.en
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle')
  const [message, setMessage] = useState('')
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <Button
        buttonStyle="primary"
        disabled={state === 'busy'}
        onClick={async () => {
          if (!window.confirm(c.ask)) return
          setState('busy')
          const res = await fetch(`/api/admin/requests/${id}/convert`, { method: 'POST', credentials: 'include' })
          const json = (await res.json().catch(() => ({}))) as { projectId?: number; error?: string }
          if (!res.ok || !json.projectId) {
            setState('error')
            setMessage(json.error || c.failed)
            return
          }
          window.location.href = `/admin/collections/client-projects/${json.projectId}`
        }}
      >
        {state === 'busy' ? c.busy : c.create}
      </Button>
      {state === 'error' && <span style={{ color: 'var(--theme-error-500)' }}>{message}</span>}
    </div>
  )
}
