'use client'

import { useTranslations } from 'next-intl'
import { cn } from '@/lib/cn'
import { setTheme, useTheme } from '@/lib/theme'

export function ThemeToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const t = useTranslations('theme')
  const theme = useTheme()
  const dark = theme === 'dark'
  const next = dark ? 'light' : 'dark'
  const label = theme ? t(next === 'dark' ? 'toDark' : 'toLight') : t('toggle')

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full border border-line text-mist transition hover:border-teal-bright/50 hover:text-white',
        withLabel ? 'px-3.5 text-sm' : 'w-9',
        className,
      )}
    >
      <span className="relative block h-[18px] w-[18px]" aria-hidden>
        {/* Sun: shown in the dark theme (switches to light). */}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className={cn('absolute inset-0 h-full w-full transition-all duration-300', dark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-50 opacity-0')}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </svg>
        {/* Moon: shown in the light theme (switches to dark). */}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cn('absolute inset-0 h-full w-full transition-all duration-300', dark ? '-rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100')}>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      </span>
      {withLabel && <span>{label}</span>}
    </button>
  )
}
