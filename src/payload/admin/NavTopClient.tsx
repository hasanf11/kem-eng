'use client'

import { Link, useNav, useTranslation } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { AdminPrefs } from './AdminPrefs'
import { MONOGRAM_SHAPES, MONOGRAM_VIEWBOX } from '@/lib/brand'

const copy: Record<string, { dashboard: string; waiting: string }> = {
  en: { dashboard: 'Dashboard', waiting: 'new requests' },
  ar: { dashboard: 'الرئيسية', waiting: 'طلبات جديدة' },
  fr: { dashboard: 'Tableau de bord', waiting: 'nouvelles demandes' },
}

// Payload starts with the menu closed below 1440px. Laptops have room for it, so it opens once per visit.
let opened = false

export function NavTopClient({ waiting }: { waiting: number }) {
  const { shouldAnimate, setNavOpen } = useNav()
  const { i18n } = useTranslation()
  const pathname = usePathname()
  const c = copy[i18n.language] ?? copy.en

  useEffect(() => {
    // Payload has finished reading the window size once it allows the menu to animate.
    if (!shouldAnimate || opened) return
    opened = true
    if (window.matchMedia('(min-width: 1100px) and (max-width: 1440px)').matches) setNavOpen(true)
  }, [shouldAnimate, setNavOpen])

  return (
    <div className="kem-nav">
      <div className="kem-nav__brand">
        <svg viewBox={MONOGRAM_VIEWBOX} width={50} height={22} aria-hidden="true" fill="currentColor" stroke="currentColor" strokeWidth={3} strokeLinejoin="round">
          {MONOGRAM_SHAPES.map((p) => (
            <polygon key={p} points={p} />
          ))}
        </svg>
        <span>KEM Engineering</span>
      </div>
      <AdminPrefs />
      <Link id="nav-dashboard" className={`nav__link${pathname === '/admin' ? ' active' : ''}`} href="/admin" prefetch={false}>
        <span className="nav__link-label">{c.dashboard}</span>
      </Link>
      {waiting > 0 && (
        <style>{`.nav #nav-requests::after{content:"${waiting > 99 ? '99+' : waiting}" / "${waiting} ${c.waiting}"}`}</style>
      )}
    </div>
  )
}
