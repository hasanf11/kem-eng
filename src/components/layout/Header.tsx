'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/cn'
import { mainNav } from '@/lib/nav'
import { useWhatsapp } from '@/components/providers/SiteProvider'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Logo } from './Logo'
import { HeaderActions } from './HeaderActions'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { SearchPalette } from '@/components/search/SearchPalette'
import type { SearchItem } from '@/lib/content/searchIndex'

export function Header({ searchIndex }: { searchIndex: SearchItem[] }) {
  const t = useTranslations()
  const whatsappUrl = useWhatsapp()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [overStage, setOverStage] = useState(false)

  useEffect(() => {
    // Sections marked data-stage="dark" (the 3D city) stay dark in both themes,
    // so the header switches to its dark colours while it sits over one.
    const onScroll = () => {
      setScrolled(window.scrollY > 12)
      const y = 36
      let over = false
      document.querySelectorAll('[data-stage="dark"]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top <= y && r.bottom > y) over = true
      })
      setOverStage(over)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header
      data-theme={overStage && !open ? 'dark' : undefined}
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-500',
        open ? 'border-b border-white/5 bg-night' : scrolled ? 'border-b border-white/5 bg-night/75 backdrop-blur-xl' : 'bg-transparent',
      )}
    >
      <div className="container-kem flex h-16 items-center justify-between gap-3 lg:h-20 xl:gap-6">
        <Link href="/" aria-label="KEM Engineering" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors xl:px-3.5',
                isActive(item.href) ? 'text-white' : 'text-mist hover:text-white',
              )}
            >
              {t(`nav.${item.key}`)}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-1.5 lg:flex xl:gap-3">
          <SearchPalette shortcut items={searchIndex} triggerClassName="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 xl:h-10 xl:w-10 text-mist transition hover:border-teal-bright hover:text-white" />
          <ThemeToggle className="border-white/10 xl:h-10 xl:w-10" />
          <LanguageSwitcher />
          <HeaderActions />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
        <SearchPalette items={searchIndex} triggerClassName="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-mist" />
        <button
          type="button"
          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/10"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? t('common.close') : t('common.menu')}</span>
          <span className={cn('absolute h-0.5 w-5 bg-white transition-transform', open ? 'rotate-45' : '-translate-y-1.5')} />
          <span className={cn('absolute h-0.5 w-5 bg-white transition-opacity', open && 'opacity-0')} />
          <span className={cn('absolute h-0.5 w-5 bg-white transition-transform', open ? '-rotate-45' : 'translate-y-1.5')} />
        </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/5 bg-night/95 backdrop-blur-xl lg:hidden"
      >
        <nav aria-label="Mobile" className="container-kem flex flex-col gap-1 py-6">
          {mainNav.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="border-b border-white/5 py-4 font-display text-2xl font-semibold text-white"
            >
              {t(`nav.${item.key}`)}
            </Link>
          ))}
          <div className="mt-6 flex flex-col gap-3">
            <HeaderActions stacked />
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="text-center text-sm text-mist underline">
              {t('common.whatsapp')}
            </a>
          </div>
          <div className="mt-6 flex items-center justify-between gap-3">
            <LanguageSwitcher />
            <ThemeToggle withLabel />
          </div>
        </nav>
      </div>
    </header>
  )
}
