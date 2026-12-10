'use client'

import { useSyncExternalStore } from 'react'

import { THEME_KEY, themeColors, type Theme } from './themeConfig'

export type { Theme }

const EVENT = 'kem:theme'

function read(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

export function setTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.add('theme-switching')
  root.setAttribute('data-theme', theme)
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors[theme])
  window.dispatchEvent(new Event(EVENT))
  // Colour changes apply at once instead of animating every element separately.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')))
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) setTheme(e.newValue)
  }
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', onStorage)
  }
}

/** Current theme; undefined during server rendering. */
export function useTheme(): Theme | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined)
}
