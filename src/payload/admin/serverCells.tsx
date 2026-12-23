import type { DefaultServerCellComponentProps } from 'payload'
import { Avatar } from './Avatar'

const idOf = (v: unknown) => (v && typeof v === 'object' && 'id' in v ? (v as { id: number }).id : (v as number | null | undefined))

/** Project title with its cover picture. */
export async function ProjectCell({ cellData, collectionSlug, payload, rowData }: DefaultServerCellComponentProps) {
  const cover = idOf(rowData?.cover)
  const media = cover ? await payload.findByID({ collection: 'media', id: cover, depth: 0, disableErrors: true }) : null
  const src = media?.sizes?.thumb?.url || media?.url
  return (
    <a className="kem-project" href={`/admin/collections/${collectionSlug}/${rowData?.id}`}>
      <span className="kem-project__pic">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" loading="lazy" width={56} height={42} />
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 20V9l6-3v14M10 20V4l10 4v12M3 20h18M14 10h2M14 13.5h2M14 17h2" />
          </svg>
        )}
      </span>
      <span>{String(cellData || '—')}</span>
    </a>
  )
}

const unassigned: Record<string, string> = { en: 'Unassigned', ar: 'غير معيّن', fr: 'Non attribué' }

/** Staff member by name, with initials. */
export async function PersonCell({ cellData, i18n, payload }: DefaultServerCellComponentProps) {
  const id = idOf(cellData)
  const person = id ? await payload.findByID({ collection: 'users', id, depth: 0, disableErrors: true }) : null
  if (!person) return <span className="kem-muted">{unassigned[i18n.language] ?? unassigned.en}</span>
  const name = person.name || person.email
  return (
    <span className="kem-person">
      <Avatar name={name} small /> {name}
    </span>
  )
}
