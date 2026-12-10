'use client'

import { track as vercelTrack } from '@vercel/analytics'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

export type AnalyticsEvent = 'generate_lead' | 'contact_click' | 'calculator_pdf'

/**
 * Records a key action. Google Analytics receives it only when the visitor
 * accepted analytics cookies; Vercel Analytics is cookieless.
 */
export function track(name: AnalyticsEvent, params: Record<string, string> = {}) {
  try {
    window.gtag?.('event', name, params)
  } catch {}
  try {
    vercelTrack(name, params)
  } catch {}
}
