'use client'

import { useTheme, useTranslation } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

const languages = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ar', label: 'ع', name: 'العربية' },
  { code: 'fr', label: 'FR', name: 'Français' },
] as const

const labels: Record<string, { theme: string; toDark: string; toLight: string; language: string }> = {
  en: { theme: 'Theme', toDark: 'Switch to dark mode', toLight: 'Switch to light mode', language: 'Admin language' },
  ar: { theme: 'المظهر', toDark: 'التبديل إلى الوضع الداكن', toLight: 'التبديل إلى الوضع الفاتح', language: 'لغة لوحة التحكم' },
  fr: { theme: 'Thème', toDark: 'Passer en mode sombre', toLight: 'Passer en mode clair', language: 'Langue de l’administration' },
}

/** Theme switch and interface language, in the admin's top bar. */
export function AdminPrefs() {
  const { theme, setTheme } = useTheme()
  const { i18n, switchLanguage } = useTranslation()
  const router = useRouter()
  const [pending, start] = useTransition()
  const l = labels[i18n.language] ?? labels.en
  const dark = theme === 'dark'

  return (
    <div className="kem-prefs">
      <button
        type="button"
        className="kem-prefs__theme"
        role="switch"
        aria-checked={dark}
        aria-label={dark ? l.toLight : l.toDark}
        title={dark ? l.toLight : l.toDark}
        onClick={() => setTheme(dark ? 'light' : 'dark')}
      >
        <span className="kem-prefs__thumb" aria-hidden="true">
          {dark ? (
            <svg viewBox="0 0 24 24" width="13" height="13" fill="#8db7dc">
              <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
            </svg>
          )}
        </span>
      </button>
      <div role="group" aria-label={l.language} className="kem-prefs__lang">
        {languages.map((x) => (
          <button
            key={x.code}
            type="button"
            lang={x.code}
            disabled={pending}
            aria-pressed={i18n.language === x.code}
            title={x.name}
            onClick={() =>
              start(async () => {
                if (i18n.language === x.code) return
                await switchLanguage?.(x.code)
                router.refresh()
              })
            }
          >
            {x.label}
          </button>
        ))}
      </div>
    </div>
  )
}
