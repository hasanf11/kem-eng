'use client'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Script from 'next/script'
import { useEffect } from 'react'
import { track } from '@/lib/analytics'
import { useConsent } from '@/lib/consent'

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? ''
const gaConfigured = /^G-[A-Z0-9]+$/.test(GA_ID)
/** Vercel sets this on its deployments; its analytics scripts exist only there. */
const onVercel = Boolean(process.env.NEXT_PUBLIC_VERCEL_ENV)

/** Removes Google Analytics cookies after the visitor withdraws consent. */
function clearGaCookies() {
  const host = location.hostname
  const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`]
  for (const name of document.cookie.split(';').map((c) => c.split('=')[0].trim())) {
    if (!name.startsWith('_ga')) continue
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ''}`
  }
}

/** Visit statistics and key-action events, respecting the visitor's cookie choice. */
export function SiteAnalytics() {
  const consent = useConsent()
  const gaOn = gaConfigured && Boolean(consent?.analytics)

  useEffect(() => {
    if (!gaConfigured || consent === undefined) return
    ;(window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = !gaOn
    if (!gaOn) clearGaCookies()
  }, [consent, gaOn])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      const href = a?.getAttribute('href')
      if (!href) return
      if (href.startsWith('https://wa.me/')) track('contact_click', { method: 'whatsapp' })
      else if (href.startsWith('tel:')) track('contact_click', { method: 'phone' })
      else if (href.startsWith('mailto:')) track('contact_click', { method: 'email' })
      else if (href.startsWith('/api/calculators/pdf')) track('calculator_pdf', { kind: new URLSearchParams(href.split('?')[1]).get('kind') ?? '' })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return (
    <>
      {onVercel && <Analytics />}
      {onVercel && <SpeedInsights />}
      {gaOn && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
    </>
  )
}

/** Records a completed request once, on the thank-you page. */
export function TrackLead({ type, reference }: { type: string; reference?: string }) {
  useEffect(() => {
    const key = `kem_lead_${reference ?? type}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, '1')
    } catch {}
    track('generate_lead', { form: type })
  }, [type, reference])
  return null
}
