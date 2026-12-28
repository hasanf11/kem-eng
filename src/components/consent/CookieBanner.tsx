'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/cn'
import { type Consent, getConsent, OPEN_CONSENT, openConsentSettings, setConsent, useConsent } from '@/lib/consent'

const btn = 'inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition'

/** Cookie choices: shown until the visitor chooses, and again from "Cookie settings". */
export function CookieBanner() {
  const t = useTranslations('consent')
  const consent = useConsent()
  const [reopened, setReopened] = useState(false)
  const [details, setDetails] = useState(false)
  const [draft, setDraft] = useState<Consent>({ analytics: false, media: false })
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const open = () => {
      setDraft(getConsent() ?? { analytics: false, media: false })
      setDetails(true)
      setReopened(true)
      requestAnimationFrame(() => panel.current?.focus())
    }
    window.addEventListener(OPEN_CONSENT, open)
    return () => window.removeEventListener(OPEN_CONSENT, open)
  }, [])

  useEffect(() => {
    if (!reopened) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setReopened(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [reopened])

  if (consent === undefined || (consent && !reopened)) return null

  const choose = (c: Consent) => {
    setConsent(c)
    setReopened(false)
    setDetails(false)
  }

  const options: { key: keyof Consent | 'necessary' }[] = [{ key: 'necessary' }, { key: 'analytics' }, { key: 'media' }]

  return (
    <div
      ref={panel}
      tabIndex={-1}
      role="region"
      aria-labelledby="cookie-title"
      className="fixed inset-x-2 bottom-2 z-[62] max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-2xl border border-white/10 bg-ink/95 p-4 shadow-2xl shadow-black/60 outline-none backdrop-blur-xl sm:inset-x-auto sm:bottom-6 sm:start-6 sm:w-[420px] sm:p-5"
    >
      <h2 id="cookie-title" className="font-display text-base font-semibold text-white">{t('title')}</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-mist sm:mt-2 sm:text-sm">
        {t('text')}{' '}
        <Link href="/legal/cookies" className="text-teal-soft underline hover:text-white">{t('policy')}</Link>
      </p>

      {details && (
        <fieldset className="mt-4 space-y-2">
          <legend className="sr-only">{t('settings')}</legend>
          {options.map(({ key }) => {
            const fixed = key === 'necessary'
            const checked = fixed ? true : draft[key]
            return (
              <label key={key} className={cn('flex gap-3 rounded-xl border border-white/10 p-3', !fixed && 'cursor-pointer hover:border-white/20')}>
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 accent-[#1fa3b3]"
                  checked={checked}
                  disabled={fixed}
                  onChange={(e) => !fixed && setDraft((d) => ({ ...d, [key]: e.target.checked }))}
                />
                <span className="text-sm">
                  <span className="font-semibold text-white">{t(`${key}.title`)}</span>
                  {fixed && <span className="ms-2 text-xs text-teal-soft">{t('alwaysOn')}</span>}
                  <span className="mt-0.5 block text-xs leading-relaxed text-mist">{t(`${key}.text`)}</span>
                </span>
              </label>
            )
          })}
        </fieldset>
      )}

      <div className="mt-3 grid grid-cols-2 gap-x-2 sm:mt-4 sm:flex sm:flex-wrap sm:gap-2">
        <button type="button" className={cn(btn, 'bg-teal text-on-teal hover:bg-teal-bright')} onClick={() => choose({ analytics: true, media: true })}>
          {t('acceptAll')}
        </button>
        <button type="button" className={cn(btn, 'border border-white/15 text-white hover:border-teal-bright')} onClick={() => choose({ analytics: false, media: false })}>
          {t('necessaryOnly')}
        </button>
        {details ? (
          <button type="button" className={cn(btn, 'col-span-2 text-white underline-offset-4 hover:underline max-sm:pb-0')} onClick={() => choose(draft)}>
            {t('save')}
          </button>
        ) : (
          <button type="button" className={cn(btn, 'col-span-2 text-white underline-offset-4 hover:underline max-sm:pb-0')} aria-expanded={false} onClick={() => setDetails(true)}>
            {t('customize')}
          </button>
        )}
      </div>
    </div>
  )
}

/** Footer link that reopens the cookie choices. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations('consent')
  return (
    <button type="button" className={className} onClick={openConsentSettings}>
      {t('settings')}
    </button>
  )
}
