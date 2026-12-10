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
import { Icon } from '@/components/ui/Icon'
import { toolGroups } from '@/lib/toolsNav'
import { ToolsMenu } from './ToolsMenu'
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
      className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 lg:pt-4"
    >
      <div
        data-solid={scrolled || open ? '' : undefined}
        className="glass-bar pointer-events-auto mx-auto max-w-7xl rounded-2xl transition-[background-color,box-shadow] duration-500"
      >
        <div className="flex h-14 items-center justify-between gap-3 ps-4 pe-2 sm:ps-5 lg:h-16 lg:pe-3 2xl:gap-6">
          <Link href="/" aria-label="KEM Engineering" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
            {mainNav.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors',
                  isActive(item.href) ? 'bg-teal/10 text-white' : 'text-mist hover:text-white',
                )}
              >
                {t(`nav.${item.key}`)}
              </Link>
            ))}
            <span aria-hidden className="mx-1.5 h-5 w-px bg-line" />
            <ToolsMenu />
          </nav>

          <div className="hidden shrink-0 items-center gap-2 xl:flex 2xl:gap-3">
            <SearchPalette shortcut items={searchIndex} triggerClassName="flex h-10 w-10 items-center justify-center rounded-full border border-line text-mist transition hover:border-teal-bright hover:text-white" />
            <ThemeToggle />
            <LanguageSwitcher />
            <HeaderActions />
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <ThemeToggle />
            <SearchPalette items={searchIndex} triggerClassName="flex h-10 w-10 items-center justify-center rounded-full border border-line text-mist" />
            <button
              type="button"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line"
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
          className="max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain border-t border-line xl:hidden"
        >
          <nav aria-label="Mobile" className="grid gap-6 p-4 sm:p-6 md:grid-cols-2 md:gap-8">
            <div className="flex flex-col">
              {mainNav.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className="border-b border-line py-3.5 font-display text-xl font-semibold text-white aria-[current=page]:text-teal-bright"
                >
                  {t(`nav.${item.key}`)}
                </Link>
              ))}
            </div>
            <div>
              <p className="pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">{t('toolsMenu.title')}</p>
              <div className="grid gap-1">
                {toolGroups.flatMap((g) => g.items).map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-medium text-white transition hover:bg-teal/10"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal/12 text-teal-bright">
                      <Icon name={item.icon} className="h-4 w-4" />
                    </span>
                    {t(`nav.${item.key}`)}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3 md:col-span-2">
              <HeaderActions stacked />
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="text-center text-sm text-mist underline">
                {t('common.whatsapp')}
              </a>
              <div className="mt-2 flex justify-center border-t border-line pt-4">
                <LanguageSwitcher />
              </div>
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
