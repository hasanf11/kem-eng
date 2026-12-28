import { cn } from '@/lib/cn'
import { MONOGRAM_SHAPES, MONOGRAM_VIEWBOX } from '@/lib/brand'

/** The KEM monogram in the logo's teal (or the current text colour). */
export function Monogram({ className, mono = false }: { className?: string; mono?: boolean }) {
  return (
    <svg viewBox={MONOGRAM_VIEWBOX} className={cn('shrink-0 overflow-visible', !mono && 'text-brand', className)} fill="currentColor" stroke="currentColor" strokeWidth={3} strokeLinejoin="round" aria-hidden="true">
      {MONOGRAM_SHAPES.map((p) => (
        <polygon key={p} points={p} />
      ))}
    </svg>
  )
}

/**
 * KEM Engineering logo.
 * `inline`: monogram beside the name (menu bar). `stacked`: name under the monogram, as in the logo file.
 */
export function Logo({ className, variant = 'inline' }: { className?: string; variant?: 'inline' | 'stacked' }) {
  if (variant === 'stacked') {
    return (
      <span className={cn('inline-flex w-36 flex-col items-stretch gap-2', className)} dir="ltr">
        <Monogram className="h-auto w-full" />
        <span className="flex justify-between font-display text-[13.5px] leading-none font-bold text-white" aria-hidden="true">
          {'KEM ENGINEERING'.split('').map((c, i) => (
            c === ' ' ? <span key={i} className="w-1.5" /> : <span key={i}>{c}</span>
          ))}
        </span>
        <span className="sr-only">KEM Engineering</span>
      </span>
    )
  }
  return (
    <span className={cn('inline-flex items-center gap-3 max-[359px]:gap-2', className)} dir="ltr">
      <Monogram className="h-7 w-auto max-[359px]:h-6" />
      <span className="flex flex-col border-s border-line ps-3 leading-none max-[359px]:ps-2">
        <span className="font-display text-[15px] font-bold tracking-[0.2em] text-white">KEM</span>
        <span className="mt-1 text-[8.5px] font-semibold tracking-[0.3em] max-[359px]:tracking-[0.12em] text-mist">ENGINEERING</span>
      </span>
    </span>
  )
}
