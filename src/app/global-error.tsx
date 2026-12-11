'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect, useState } from 'react'

const text = {
  en: { title: 'Something went wrong', lead: 'The page could not be loaded. Please try again in a moment.', retry: 'Try again', home: 'Back to the homepage', dir: 'ltr' },
  ar: { title: 'حدث خطأ ما', lead: 'تعذّر تحميل الصفحة. يُرجى المحاولة مجدداً بعد قليل.', retry: 'إعادة المحاولة', home: 'العودة إلى الصفحة الرئيسية', dir: 'rtl' },
  fr: { title: 'Une erreur est survenue', lead: 'La page n’a pas pu être chargée. Merci de réessayer dans un instant.', retry: 'Réessayer', home: 'Retour à l’accueil', dir: 'ltr' },
} as const

/** Last-resort page when the site layout itself fails; it carries its own styles. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const [locale, setLocale] = useState<keyof typeof text>('en')
  useEffect(() => {
    Sentry.captureException(error)
    const first = location.pathname.split('/')[1]
    if (first === 'ar' || first === 'fr') setLocale(first)
  }, [error])
  const t = text[locale]
  const home = locale === 'en' ? '/' : `/${locale}`
  return (
    <html lang={locale} dir={t.dir}>
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#070a0f', color: '#e8eef2', fontFamily: 'system-ui, sans-serif' }}>
        <title>{t.title}</title>
        <main style={{ maxWidth: 560, padding: 32 }}>
          <p style={{ color: '#1fa3b3', letterSpacing: '0.2em', fontSize: 12, fontWeight: 700 }}>KEM ENGINEERING</p>
          <h1 style={{ fontSize: 36, margin: '16px 0' }}>{t.title}</h1>
          <p style={{ color: '#9aa8b3', lineHeight: 1.6 }}>{t.lead}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
            <button type="button" onClick={() => retry()} style={{ background: '#177e8d', color: '#fff', border: 0, borderRadius: 999, padding: '12px 24px', fontWeight: 600, cursor: 'pointer' }}>
              {t.retry}
            </button>
            <a href={home} style={{ color: '#fff', border: '1px solid rgba(255,255,255,.2)', borderRadius: 999, padding: '12px 24px', fontWeight: 600, textDecoration: 'none' }}>
              {t.home}
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
