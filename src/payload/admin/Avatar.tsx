/** Round badge with a person's initials. */
export function Avatar({ name, small }: { name: string; small?: boolean }) {
  const parts = name.trim().split(/[\s@.]+/).filter(Boolean)
  const initials = [parts[0], parts.length > 1 ? parts[1] : ''].map((p) => Array.from(p ?? '')[0] ?? '').join('').toUpperCase()
  return (
    <span className={`kem-avatar${small ? ' kem-avatar--small' : ''}`} aria-hidden="true">
      {initials || '?'}
    </span>
  )
}
