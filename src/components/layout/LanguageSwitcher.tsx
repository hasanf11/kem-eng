'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useId, useRef, useState, useTransition } from 'react'
import { Icon } from '@/components/ui/Icon'
import { usePathname, useRouter } from '@/i18n/navigation'
import { localeNames, publishedLocales, type Locale } from '@/i18n/routing'
import { cn } from '@/lib/cn'

const short = (code: Locale) => (code === 'ar' ? 'ع' : code.toUpperCase())

/** Header button with the current language; it opens the list of languages. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations('common')
  const locale = useLocale() as Locale
  const pathname = usePathname()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const options = publishedLocales.includes(locale) ? publishedLocales : [...publishedLocales, locale]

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

  const choose = (code: Locale) => {
    setOpen(false)
    if (code !== locale) startTransition(() => router.replace(pathname, { locale: code }))
  }

  return (
    <div
      ref={root}
      className={cn('relative', className)}
      onBlur={(e) => {
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${t('language')}: ${localeNames[locale]}`}
        disabled={pending}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border text-xs sm:px-3 font-semibold transition',
          open ? 'border-teal-bright bg-teal/10 text-white' : 'border-line text-mist hover:border-teal-bright hover:text-white',
          pending && 'opacity-60',
        )}
      >
        <Icon name="globe" className="hidden h-4 w-4 text-teal-bright sm:block" />
        {short(locale)}
        <Icon name="chevron" className={cn('hidden h-3 w-3 transition-transform sm:block duration-300', open && 'rotate-180')} />
      </button>

      <ul
        id={panelId}
        hidden={!open}
        className="glass-panel absolute end-0 top-full mt-3 w-52 origin-top rounded-2xl p-2 transition duration-200 starting:-translate-y-2 starting:opacity-0"
      >
        {options.map((code) => {
          const current = code === locale
          return (
            <li key={code}>
              <button
                type="button"
                lang={code}
                aria-current={current ? 'true' : undefined}
                onClick={() => choose(code)}
                className={cn(
                  'group flex w-full items-center gap-3 rounded-xl p-2 text-sm font-semibold transition hover:bg-teal/10 focus-visible:bg-teal/10',
                  current ? 'text-white' : 'text-mist hover:text-white',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-xs font-bold transition',
                    current ? 'bg-teal text-on-teal' : 'bg-teal/12 text-teal-bright group-hover:bg-teal group-hover:text-on-teal',
                  )}
                >
                  {short(code)}
                </span>
                {localeNames[code]}
                {current && <Icon name="check" className="ms-auto me-1 h-4 w-4 text-teal-bright" />}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
