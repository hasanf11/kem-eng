export function ProgressBar({ value, color = '#1fa3b3', label }: { value: number; color?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 overflow-hidden rounded-full bg-white/5">
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${v}%`, background: color }} />
    </div>
  )
}

/** Circular progress used for a project's overall completion. */
export function ProgressRing({ value, size = 88 }: { value: number; size?: number }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  const r = 40
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${v}%`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-line)" strokeWidth="9" />
      {v > 0 && <circle cx="50" cy="50" r={r} fill="none" stroke="#1fa3b3" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(v / 100) * c} ${c}`} transform="rotate(-90 50 50)" />}
      <text x="50" y="56" textAnchor="middle" className="fill-white font-display text-[20px] font-semibold">
        {v}%
      </text>
    </svg>
  )
}
