'use client'

import LogoLoop, { type LogoItem } from '@/components/reactbits/LogoLoop'

/** Endless, slow strip of names; it stops for reduced motion and pauses on hover. */
export function TrustLoop({ items, label, variant, direction = 'left' }: { items: readonly string[]; label: string; variant: 'partner' | 'standard'; direction?: 'left' | 'right' }) {
  const logos: LogoItem[] = items.map((name) => ({
    node:
      variant === 'partner' ? (
        <span className="font-display text-2xl font-semibold tracking-tight text-white/80">{name}</span>
      ) : (
        <span className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-paper/90">{name}</span>
      ),
    title: name,
  }))
  // Short lists are repeated so the strip never shows a gap.
  const filled = logos.length < 6 ? [...logos, ...logos] : logos
  return (
    <div dir="ltr">
      <LogoLoop logos={filled} ariaLabel={label} speed={variant === 'partner' ? 36 : 28} direction={direction} logoHeight={36} gap={variant === 'partner' ? 72 : 14} pauseOnHover fadeOut fadeOutWidth={80} />
    </div>
  )
}
