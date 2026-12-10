'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import { TextField } from '@/components/forms/fields'
import { Button } from '@/components/ui/Button'
import { useRouter } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { portalBrowserClient } from '@/lib/portal/browser'

type Mode = 'password' | 'link' | 'reset'

/** Portal sign-in: password, an emailed sign-in link, or a password reset. */
export function LoginForm() {
  const t = useTranslations('portal.login')
  const locale = useLocale()
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null)

  const authUrl = (next: string) => {
    const prefix = locale === routing.defaultLocale ? '' : `/${locale}`
    return `${window.location.origin}${prefix}/portal/auth?mode=${next}`
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = portalBrowserClient()
    if (!supabase) return
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMessage({ kind: 'error', text: t('errors.email') })
    setBusy(true)
    setMessage(null)
    try {
      if (mode === 'password') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) {
          setMessage({ kind: 'error', text: error.status === 429 ? t('errors.tooMany') : error.status === 400 ? t('errors.credentials') : t('errors.server') })
          return
        }
        router.replace('/portal')
        router.refresh()
        return
      }
      const { error } =
        mode === 'link'
          ? await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false, emailRedirectTo: authUrl('signin') } })
          : await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: authUrl('reset') })
      if (error?.status === 429) {
        setMessage({ kind: 'error', text: t('errors.tooMany') })
        return
      }
      // Same answer whether or not the account exists, so the form does not reveal who is a client.
      setMessage({ kind: 'ok', text: t('linkSent') })
    } catch {
      setMessage({ kind: 'error', text: t('errors.server') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <div role="tablist" className="grid grid-cols-2 rounded-full border border-line p-1 text-sm">
        {(['password', 'link'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m || (m === 'password' && mode === 'reset')}
            onClick={() => (setMode(m), setMessage(null))}
            className={`rounded-full px-4 py-2 font-semibold transition ${mode === m || (m === 'password' && mode === 'reset') ? 'bg-teal text-on-teal' : 'text-mist hover:text-white'}`}
          >
            {t(`modes.${m}`)}
          </button>
        ))}
      </div>
      <TextField label={t('email')} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
      {mode === 'password' && (
        <TextField label={t('password')} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
      )}
      {mode === 'reset' && <p className="text-sm text-mist">{t('resetHelp')}</p>}
      {mode === 'link' && <p className="text-sm text-mist">{t('linkHelp')}</p>}
      {message && (
        <p role={message.kind === 'error' ? 'alert' : 'status'} className={`rounded-xl p-3 text-sm ${message.kind === 'error' ? 'bg-red-500/10 text-red-200' : 'bg-teal/15 text-teal-soft'}`}>
          {message.text}
        </p>
      )}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? t('wait') : t(`submit.${mode}`)}
      </Button>
      {mode === 'password' ? (
        <button type="button" onClick={() => (setMode('reset'), setMessage(null))} className="text-sm text-teal-soft hover:text-white">
          {t('forgot')}
        </button>
      ) : mode === 'reset' ? (
        <button type="button" onClick={() => (setMode('password'), setMessage(null))} className="text-sm text-teal-soft hover:text-white">
          {t('backToPassword')}
        </button>
      ) : null}
    </form>
  )
}
