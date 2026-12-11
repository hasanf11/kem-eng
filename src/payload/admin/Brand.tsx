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

/** Small square mark in the admin top bar (Payload gives it an 18px slot): the monogram in white on the logo's teal. */
export function AdminIcon() {
  return (
    <svg viewBox="0 0 64 64" width={18} height={18} aria-hidden="true" style={{ display: 'block' }}>
      <rect width="64" height="64" rx="12" fill={BRAND_TEAL} />
      <g transform="translate(8 22.6) scale(.1778)" fill="#fff" stroke="#fff" strokeWidth={5} strokeLinejoin="round">
        {MONOGRAM_SHAPES.map((p) => (
          <polygon key={p} points={p} />
        ))}
      </g>
    </svg>
  )
}
