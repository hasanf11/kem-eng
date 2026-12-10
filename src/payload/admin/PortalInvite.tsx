'use client'

import { Button, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'

type Row = { email?: string }

/** Sends the Supabase portal invitation (or a password reset for existing accounts) to each portal user. */
export function PortalInvite() {
  const { id } = useDocumentInfo()
  const count = useFormFields(([fields]) => Number(fields.portalUsers?.rows?.length ?? fields.portalUsers?.value ?? 0))
  const emails = useFormFields(([fields]) => {
    const out: string[] = []
    for (let i = 0; i < 50; i++) {
      const v = fields[`portalUsers.${i}.email`]?.value
      if (typeof v === 'string' && v) out.push(v)
    }
    return out.join('|')
  })
  const [status, setStatus] = useState<Record<string, string>>({})

  if (!id) return <p style={{ color: 'var(--theme-elevation-500)' }}>Save the client first, then invite its portal users from here.</p>
  const list = emails ? emails.split('|') : []
  if (!count || !list.length) return null

  return (
    <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: '14px 18px', margin: '8px 0 28px' }}>
      <h4 style={{ margin: '0 0 6px' }}>Portal access</h4>
      <p style={{ margin: '0 0 12px', color: 'var(--theme-elevation-500)' }}>Save changes first. The email lets the person choose a password and sign in at /portal.</p>
      {list.map((email) => (
        <div key={email} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
          <code>{email}</code>
          <Button
            size="small"
            buttonStyle="secondary"
            disabled={status[email] === 'Sending…'}
            onClick={async () => {
              setStatus((s) => ({ ...s, [email]: 'Sending…' }))
              const res = await fetch('/api/admin/portal-invite', {
                method: 'POST',
                credentials: 'include',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ clientId: id, email }),
              })
              const json = (await res.json().catch(() => ({}))) as { message?: string; error?: string }
              setStatus((s) => ({ ...s, [email]: json.message || json.error || (res.ok ? 'Sent' : 'Failed') }))
            }}
          >
            Send invitation
          </Button>
          {status[email] && <span style={{ color: 'var(--theme-elevation-600)' }}>{status[email]}</span>}
        </div>
      ))}
    </div>
  )
}
