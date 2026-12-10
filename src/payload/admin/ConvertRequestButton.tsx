'use client'

import { Button } from '@payloadcms/ui'
import { useState } from 'react'

/** Creates the client company and its portal project from a request, then opens the project. */
export function ConvertRequestButton({ id }: { id: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle')
  const [message, setMessage] = useState('')
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <Button
        buttonStyle="secondary"
        disabled={state === 'busy'}
        onClick={async () => {
          if (!window.confirm('Create a client and a client project from this request?')) return
          setState('busy')
          const res = await fetch(`/api/admin/requests/${id}/convert`, { method: 'POST', credentials: 'include' })
          const json = (await res.json().catch(() => ({}))) as { projectId?: number; error?: string }
          if (!res.ok || !json.projectId) {
            setState('error')
            setMessage(json.error || 'Could not create the project.')
            return
          }
          window.location.href = `/admin/collections/client-projects/${json.projectId}`
        }}
      >
        {state === 'busy' ? 'Creating…' : 'Create client and project'}
      </Button>
      {state === 'error' && <span style={{ color: 'var(--theme-error-500)' }}>{message}</span>}
    </div>
  )
}
