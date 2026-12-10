'use client'

import type { EmailOtpType } from '@supabase/supabase-js'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { TextField } from '@/components/forms/fields'
import { Button, ButtonLink } from '@/components/ui/Button'
import { useRouter } from '@/i18n/navigation'
import { portalBrowserClient } from '@/lib/portal/browser'

type Stage = 'checking' | 'setPassword' | 'invalid' | 'saving'

/**
 * Landing page of every portal email link (invitation, sign-in link, password reset).
 * Signs the person in from the link, then asks invited users and resets for a new password.
 */
export function AuthCallback() {
  const t = useTranslations('portal.auth')
  const router = useRouter()
  const [stage, setStage] = useState<Stage>('checking')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = portalBrowserClient()
    if (!supabase) return setStage('invalid')
    const url = new URL(window.location.href)
    const hash = new URLSearchParams(url.hash.slice(1))
    const mode = url.searchParams.get('mode')
    const type = (url.searchParams.get('type') ?? hash.get('type')) as EmailOtpType | null

    const run = async () => {
      let ok = false
      if (hash.get('access_token') && hash.get('refresh_token')) {
        ok = !(await supabase.auth.setSession({ access_token: hash.get('access_token')!, refresh_token: hash.get('refresh_token')! })).error
      } else if (url.searchParams.get('code')) {
        ok = !(await supabase.auth.exchangeCodeForSession(url.searchParams.get('code')!)).error
      } else if (url.searchParams.get('token_hash') && type) {
        ok = !(await supabase.auth.verifyOtp({ token_hash: url.searchParams.get('token_hash')!, type })).error
      } else {
        ok = Boolean((await supabase.auth.getSession()).data.session)
      }
      // Remove tokens from the address bar.
      window.history.replaceState(window.history.state, '', url.pathname + (mode ? `?mode=${mode}` : ''))
      if (!ok) return setStage('invalid')
      if (mode === 'reset' || mode === 'invite' || type === 'invite' || type === 'recovery') return setStage('setPassword')
      router.replace('/portal')
      router.refresh()
    }
    void run()
  }, [router])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 10) return setError(t('errors.short'))
    if (password !== confirm) return setError(t('errors.match'))
    const supabase = portalBrowserClient()!
    setStage('saving')
    const { error: err } = await supabase.auth.updateUser({ password })
    if (err) {
      setStage('setPassword')
      return setError(err.code === 'same_password' ? t('errors.same') : err.code === 'weak_password' ? t('errors.weak') : t('errors.server'))
    }
    router.replace('/portal')
    router.refresh()
  }

  if (stage === 'checking') return <p className="text-mist" role="status">{t('checking')}</p>
  if (stage === 'invalid')
    return (
      <div className="grid gap-5">
        <p className="text-paper">{t('invalid')}</p>
        <ButtonLink href="/portal/login">{t('backToLogin')}</ButtonLink>
      </div>
    )
  return (
    <form onSubmit={save} noValidate className="grid gap-5">
      <h2 className="font-display text-xl font-semibold text-white">{t('setTitle')}</h2>
      <p className="text-sm text-mist">{t('setHelp')}</p>
      <TextField label={t('password')} type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
      <TextField label={t('confirm')} type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} dir="ltr" />
      {error && (
        <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </p>
      )}
      <Button type="submit" disabled={stage === 'saving'}>
        {stage === 'saving' ? t('saving') : t('save')}
      </Button>
    </form>
  )
}
