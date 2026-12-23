import { Monogram } from '@/components/layout/Logo'
import { cn } from '@/lib/cn'

const FLOORS = 12

/** Full-screen loading screen: a tower that lights up floor by floor. It fades out when `finished`. */
export function LoadingScreen({ pct, text, label, finished, className }: { pct: number; text: string; label?: string; finished: boolean; className?: string }) {
  const lit = Math.round((pct / 100) * FLOORS)
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!finished}
      data-lenis-prevent
      className={cn(
        'fixed inset-0 z-[60] flex items-center justify-center bg-night transition-opacity duration-700',
        finished ? 'pointer-events-none opacity-0' : 'opacity-100',
        className,
      )}
    >
      {/* soft city glow behind the tower */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_bottom,rgb(31_163_179/0.18),transparent_65%)]" />
      <div className="relative flex w-64 flex-col items-center text-center">
        <Monogram className="h-10 w-auto" />
        <p className="mt-3 font-display text-[13px] font-bold tracking-[0.32em] text-white" dir="ltr">
          KEM ENGINEERING
        </p>

        {/* a tower rising floor by floor as the scene loads */}
        <div className="mt-10 flex h-36 w-16 flex-col-reverse gap-[3px]" aria-hidden="true">
          {Array.from({ length: FLOORS }, (_, i) => (
            <span
              key={i}
              className={cn(
                'h-full rounded-[2px] border transition-all duration-500',
                i < lit ? 'border-teal-bright/80 bg-teal-bright/70 shadow-[0_0_14px_rgb(45_212_191/0.55)]' : 'border-white/10 bg-white/[0.03]',
              )}
              style={{ marginInline: i >= FLOORS - 2 ? '6px' : undefined }}
            />
          ))}
        </div>
        <div className="mt-1 h-px w-28 bg-white/15" aria-hidden="true" />

        <p className="mt-8 text-sm font-medium text-paper/90">{text}</p>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div className="h-full rounded-full bg-teal-bright transition-[width] duration-200" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 font-mono text-xs text-mist" dir="ltr">
          {label && <span className="sr-only">{label} </span>}
          {pct}%
        </p>
      </div>
    </div>
  )
}
