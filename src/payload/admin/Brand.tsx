import { BRAND_TEAL, MONOGRAM_SHAPES, MONOGRAM_VIEWBOX } from '@/lib/brand'

/** KEM monogram for the admin (same drawing as the website logo). */
function Monogram({ width }: { width: number }) {
  return (
    <svg viewBox={MONOGRAM_VIEWBOX} width={width} height={(width * 118) / 270} aria-hidden="true" style={{ flexShrink: 0, overflow: 'visible' }} fill={BRAND_TEAL} stroke={BRAND_TEAL} strokeWidth={3} strokeLinejoin="round">
      {MONOGRAM_SHAPES.map((p) => (
        <polygon key={p} points={p} />
      ))}
    </svg>
  )
}

/** Logo on the admin sign-in screen: the monogram above the name, as in the logo file. */
export function AdminLogo() {
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', gap: 10, width: 180 }}>
      <Monogram width={180} />
      <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 700, lineHeight: 1, color: 'var(--theme-text)' }} aria-hidden="true">
        {'KEM ENGINEERING'.split('').map((c, i) => (
          <span key={i}>{c === ' ' ? ' ' : c}</span>
        ))}
      </span>
      <span style={{ textAlign: 'center', fontSize: 10, fontWeight: 600, letterSpacing: '0.32em', color: 'var(--kem-accent-text)', marginTop: 6 }}>ADMIN</span>
    </span>
  )
}

/** Small mark in the admin navigation. */
export function AdminIcon() {
  return <Monogram width={44} />
}
