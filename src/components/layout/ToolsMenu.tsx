'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/cn'
import { toolGroups } from '@/lib/toolsNav'
import { Icon } from '@/components/ui/Icon'

/** Header button that opens the list of client tools. */
export function ToolsMenu() {
  const t = useTranslations()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const active = pathname.startsWith('/tools') || pathname.startsWith('/portal')

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        root.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors',
          active || open ? 'bg-teal/10 text-white' : 'text-mist hover:text-white',
        )}
      >
        <Icon name="grid" className="h-4 w-4 text-teal-bright" />
        {t('nav.tools')}
        <Icon name="chevron" className={cn('h-3.5 w-3.5 transition-transform duration-300', open && 'rotate-180')} />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="glass-panel absolute start-1/2 top-full mt-3 w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl p-3 rtl:translate-x-1/2"
      >
        <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">{t('toolsMenu.title')}</p>
        <div className="grid gap-1 sm:grid-cols-2">
          {toolGroups.flatMap((g) => g.items).map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              className={cn(
                'group flex items-start gap-3 rounded-xl p-3 transition hover:bg-teal/10 focus-visible:bg-teal/10 aria-[current=page]:bg-teal/10',
                item.key === 'portal' && 'sm:col-span-2 sm:mt-1 sm:border-t sm:border-line sm:pt-4',
              )}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/12 text-teal-bright transition group-hover:bg-teal group-hover:text-on-teal">
                <Icon name={item.icon} className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-white">{t(`nav.${item.key}`)}</span>
                <span className="mt-0.5 block text-xs leading-snug text-mist">{t(`toolsMenu.${item.key}`)}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
