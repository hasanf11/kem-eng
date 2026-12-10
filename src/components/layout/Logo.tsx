import { cn } from '@/lib/cn'

/** KEM mark: a tower section with service risers. Replace with KEM's final logo files when supplied. */
export function Logo({ className, withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="kem-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1fa3b3" />
            <stop offset="1" stopColor="#167c8b" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="38" height="38" rx="10" fill="url(#kem-g)" />
        <path d="M12 30V10M12 20l10-10M15.5 16.5 24 30" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M28 10v20" stroke="#070a0f" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {withWordmark && (
        <span className="flex flex-col leading-none" dir="ltr">
          <span className="font-display text-lg font-bold tracking-[0.18em] text-white">KEM</span>
          <span className="text-[9px] font-medium tracking-[0.32em] text-teal-soft">ENGINEERING</span>
        </span>
      )}
    </span>
  )
}
