import { disciplineByCode, type DisciplineCode } from '@/content/disciplines'
import type { ProjectType } from '@/lib/calculators/rates'

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

const silhouette: Record<ProjectType, { towers: number; maxH: number; wide?: boolean }> = {
  residential: { towers: 1, maxH: 0.78 },
  office: { towers: 2, maxH: 0.7 },
  hotel: { towers: 1, maxH: 0.5, wide: true },
  hospital: { towers: 1, maxH: 0.42, wide: true },
  retail: { towers: 1, maxH: 0.28, wide: true },
  industrial: { towers: 1, maxH: 0.22, wide: true },
  education: { towers: 2, maxH: 0.32, wide: true },
  mixedUse: { towers: 2, maxH: 0.85 },
}

/**
 * Generated night-time artwork for a project without photos:
 * the building outline with its MEP disciplines traced in their colours.
 */
export function ProjectCover({ seed, sector, disciplines, className }: { seed: string; sector: ProjectType; disciplines: DisciplineCode[]; className?: string }) {
  const r = hash(seed)
  const W = 640
  const H = 400
  const ground = 340
  const s = silhouette[sector]
  const bg = Array.from({ length: 18 }, (_, i) => ({ x: i * 38 - 10 + r() * 10, w: 26 + r() * 20, h: 40 + r() * 110 }))
  const towers = Array.from({ length: s.towers }, (_, i) => {
    const w = s.wide ? 300 / s.towers : 110 + r() * 30
    const h = (s.maxH - i * 0.12) * (ground - 30)
    const x = W / 2 - (s.towers * w) / 2 + i * (w + 14) - (s.towers > 1 ? 7 : 0)
    return { x, w, h }
  })
  const colors = (disciplines.length ? disciplines : (['ES'] as DisciplineCode[])).map((c) => disciplineByCode[c].color)
  const id = `pc-${seed.replace(/[^a-z0-9]/gi, '')}`

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04070b" />
          <stop offset="0.75" stopColor="#0c1a24" />
          <stop offset="1" stopColor="#123540" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.9" r="0.6">
          <stop offset="0" stopColor={colors[0]} stopOpacity="0.35" />
          <stop offset="1" stopColor={colors[0]} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={`s${i}`} cx={r() * W} cy={r() * 160} r={r() * 0.9 + 0.2} fill="#cfe9ee" opacity={0.4 + r() * 0.4} />
      ))}
      {bg.map((b, i) => (
        <g key={`b${i}`}>
          <rect x={b.x} y={ground - b.h} width={b.w} height={b.h} fill="#0b131b" />
          {Array.from({ length: Math.floor(b.h / 12) }, (_, j) =>
            r() > 0.6 ? <rect key={j} x={b.x + 5 + r() * (b.w - 12)} y={ground - b.h + 6 + j * 12} width={4} height={5} fill="#f8c77a" opacity={0.55} /> : null,
          )}
        </g>
      ))}
      {towers.map((t, i) => {
        const floors = Math.max(3, Math.floor(t.h / 14))
        return (
          <g key={`t${i}`}>
            <rect x={t.x} y={ground - t.h} width={t.w} height={t.h} fill="#0f2731" stroke="#1fa3b3" strokeOpacity={0.45} />
            {Array.from({ length: floors }, (_, f) => (
              <line key={f} x1={t.x} x2={t.x + t.w} y1={ground - f * (t.h / floors)} y2={ground - f * (t.h / floors)} stroke="#1fa3b3" strokeOpacity={0.18} />
            ))}
            {colors.slice(0, 6).map((c, k) => {
              const x = t.x + ((k + 1) * t.w) / (Math.min(colors.length, 6) + 1)
              return (
                <g key={c}>
                  <line x1={x} x2={x} y1={ground} y2={ground - t.h + 6} stroke={c} strokeWidth={2} opacity={0.9} />
                  {Array.from({ length: Math.min(floors, 8) }, (_, f) => {
                    const y = ground - (f + 0.5) * (t.h / Math.min(floors, 8))
                    const len = 8 + r() * (t.w / 3)
                    return <line key={f} x1={x} x2={x + (k % 2 ? -len : len)} y1={y} y2={y} stroke={c} strokeWidth={1.2} opacity={0.6} />
                  })}
                </g>
              )
            })}
            <rect x={t.x - 2} y={ground - t.h - 6} width={t.w + 4} height={6} fill="#1fa3b3" opacity={0.85} />
          </g>
        )
      })}
      <rect y={ground} width={W} height={H - ground} fill="#05090d" />
      <line x1={0} x2={W} y1={ground} y2={ground} stroke="#1fa3b3" strokeOpacity={0.35} />
    </svg>
  )
}
