/** Decorative animated service lines in a discipline colour. */
export function FlowLines({ color, className }: { color: string; className?: string }) {
  const paths = [
    'M0 60 H180 V140 H420 V40 H640',
    'M0 120 H90 V200 H300 V100 H520 V180 H640',
    'M0 180 H240 V60 H360 V220 H640',
  ]
  return (
    <svg viewBox="0 0 640 260" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={`fade-${color.slice(1)}`} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="0.3" stopColor={color} stopOpacity="0.8" />
          <stop offset="1" stopColor={color} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {paths.map((d, i) => (
        <g key={d}>
          <path d={d} stroke={color} strokeOpacity={0.12} strokeWidth={6} strokeLinejoin="round" />
          <path
            d={d}
            stroke={`url(#fade-${color.slice(1)})`}
            strokeWidth={2}
            strokeDasharray="14 18"
            strokeLinejoin="round"
            style={{ animation: `flow ${6 + i * 2}s linear infinite` }}
          />
        </g>
      ))}
      {[180, 420, 300, 520, 240, 360].map((x, i) => (
        <circle key={i} cx={x} cy={[60, 140, 200, 100, 180, 220][i]} r={5} fill={color} opacity={0.8} />
      ))}
      <style>{`@keyframes flow { to { stroke-dashoffset: -320; } } @media (prefers-reduced-motion: reduce) { path { animation: none !important; } }`}</style>
    </svg>
  )
}
