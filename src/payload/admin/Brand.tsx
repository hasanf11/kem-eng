/** KEM mark for the admin (same drawing as the website logo). */
function Mark({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#167c8b" />
      <path d="M12 30V10M12 20l10-10M15.5 16.5 24 30" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M28 10v20" stroke="#070a0f" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/** Logo on the admin sign-in screen. */
export function AdminLogo() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
      <Mark size={48} />
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: '0.18em' }}>KEM</span>
        <span style={{ fontSize: 10, fontWeight: 500, letterSpacing: '0.32em', color: '#1fa3b3', marginTop: 4 }}>ENGINEERING · ADMIN</span>
      </span>
    </span>
  )
}

/** Small mark in the admin navigation. */
export function AdminIcon() {
  return <Mark size={28} />
}
