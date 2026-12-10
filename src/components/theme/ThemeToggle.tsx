'use client'

import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/cn'
import { setTheme, useTheme } from '@/lib/theme'

const W = 58
const H = 30
const TRACK_LIGHT = '#dfe8ee'
const TRACK_DARK = '#1b2834'
const THUMB_LIGHT = '#ffffff'
const THUMB_DARK = '#34485a'

const Sun = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="#f59e0b" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
  </svg>
)
const Moon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="#8db7dc" aria-hidden>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
)

/** Static look-alike shown until the animated switch has loaded. */
function Placeholder({ dark }: { dark: boolean | undefined }) {
  const inset = 3
  const thumb = H - inset * 2
  return (
    <span
      aria-hidden
      className="relative block rounded-full ring-1 ring-black/10 ring-inset"
      style={{ width: W, height: H, background: dark ? TRACK_DARK : TRACK_LIGHT }}
    >
      <span
        className={cn('absolute flex items-center justify-center rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-opacity', dark === undefined && 'opacity-0')}
        style={{ top: inset, left: dark ? W - inset - thumb : inset, width: thumb, height: thumb, background: dark ? THUMB_DARK : THUMB_LIGHT }}
      >
        {dark ? <Moon /> : <Sun />}
      </span>
    </span>
  )
}

// The switch's spring animation library loads after the page is shown, so it never delays it.
const SquishSwitch = dynamic(() => import('@/components/reactbits/SquishSwitch'), {
  ssr: false,
  loading: () => <Placeholder dark={undefined} />,
})

/** Light/dark theme switch (React Bits SquishSwitch): off = light, on = dark. */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations('theme')
  const theme = useTheme()
  const dark = theme === 'dark'

  return (
    <span dir="ltr" className={cn('inline-flex', className)}>
      {theme === undefined ? (
        <Placeholder dark={undefined} />
      ) : (
        <SquishSwitch
          checked={dark}
          onChange={(on) => setTheme(on ? 'dark' : 'light')}
          ariaLabel={t('toDark')}
          width={W}
          height={H}
          radius={H / 2}
          trackColor={TRACK_LIGHT}
          trackOnColor={TRACK_DARK}
          thumbColor={THUMB_LIGHT}
          thumbOnColor={THUMB_DARK}
          offIcon={<Sun />}
          onIcon={<Moon />}
          stretch={40}
        />
      )}
    </span>
  )
}
