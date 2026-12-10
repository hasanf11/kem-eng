'use client'

import { useSyncExternalStore } from 'react'

/** Optional cookie categories; necessary cookies are always on. */
export type Consent = { analytics: boolean; media: boolean }

const COOKIE = 'kem_consent'
const MAX_AGE = 60 * 60 * 24 * 182
const CHANGE = 'kem:consent'
/** Window event that reopens the cookie settings. */
export const OPEN_CONSENT = 'kem:open-consent'

function read(): string | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(/(?:^|;\s*)kem_consent=([^;]*)/)
  return m ? decodeURIComponent(m[1]) : null
}

function parse(raw: string | null): Consent | null {
  const m = raw?.match(/^v1\.a([01])m([01])$/)
  return m ? { analytics: m[1] === '1', media: m[2] === '1' } : null
}

let cachedRaw: string | null | undefined
let cached: Consent | null = null

/** The visitor's choice, or null when they have not chosen yet. */
export function getConsent(): Consent | null {
  const raw = read()
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cached = parse(raw)
  }
  return cached
}

export function setConsent(c: Consent) {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${COOKIE}=v1.a${c.analytics ? 1 : 0}m${c.media ? 1 : 0}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`
  window.dispatchEvent(new Event(CHANGE))
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN_CONSENT))
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE, cb)
  return () => window.removeEventListener(CHANGE, cb)
}

/** The visitor's choice; `undefined` during server rendering, null when not chosen yet. */
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore(subscribe, getConsent, () => undefined)
}
