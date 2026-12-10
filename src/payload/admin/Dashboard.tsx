import type { ServerProps } from 'payload'
import { roleOf } from '../access'

const card: React.CSSProperties = { border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: '16px 20px', background: 'var(--theme-elevation-50)' }

/** Admin home: what needs attention today. */
export async function Dashboard({ payload, user }: ServerProps) {
  const role = roleOf(user)
  if (!role) return null
  if (role === 'editor') return <EditorHome />
  const today = new Date().toISOString()
  const as = { user, overrideAccess: false } as const
  const [fresh, overdue, latest] = await Promise.all([
    payload.count({ collection: 'requests', where: { status: { equals: 'new' } }, ...as }),
    payload.count({ collection: 'submittals', where: { and: [{ status: { in: ['submitted', 'underReview'] } }, { dueOn: { less_than: today } }] }, ...as }),
    payload.find({ collection: 'requests', sort: '-createdAt', limit: 6, depth: 0, select: { summary: true, type: true, status: true, createdAt: true }, ...as }),
  ])
  const stats = [
    { label: 'New requests', value: fresh.totalDocs, href: '/admin/collections/requests?where[status][equals]=new' },
    { label: 'Overdue submittals', value: overdue.totalDocs, href: '/admin/collections/submittals?where[status][in]=submitted,underReview' },
  ]
  return (
    <div style={{ marginBottom: 40 }}>
      <h2 style={{ marginBottom: 16 }}>Today</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {stats.map((s) => (
          <a key={s.label} href={s.href} style={{ ...card, textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 32, fontWeight: 700 }}>{s.value}</div>
            <div style={{ color: 'var(--theme-elevation-600)' }}>{s.label}</div>
          </a>
        ))}
      </div>
      {latest.docs.length > 0 && (
        <div style={{ ...card, marginTop: 16 }}>
          <h4 style={{ margin: '0 0 8px' }}>Latest requests</h4>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {latest.docs.map((r) => (
              <li key={r.id} style={{ padding: '6px 0', borderTop: '1px solid var(--theme-elevation-100)', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <a href={`/admin/collections/requests/${r.id}`}>{r.summary}</a>
                <span style={{ color: 'var(--theme-elevation-500)', whiteSpace: 'nowrap' }}>
                  {r.status} · {new Date(r.createdAt).toLocaleDateString('en-GB')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

const editorLinks = [
  { label: 'Projects gallery', note: 'Add or update the projects shown on the website.', href: '/admin/collections/portfolio' },
  { label: 'Media', note: 'Photos and drawings used on the website.', href: '/admin/collections/media' },
  { label: 'Site settings', note: 'Contact details, figures and partners.', href: '/admin/globals/site-settings' },
]

function EditorHome() {
  return (
    <div style={{ marginBottom: 40 }}>
      <h2 style={{ marginBottom: 16 }}>Website content</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {editorLinks.map((l) => (
          <a key={l.href} href={l.href} style={{ ...card, textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontWeight: 700 }}>{l.label}</div>
            <div style={{ color: 'var(--theme-elevation-600)', marginTop: 4 }}>{l.note}</div>
          </a>
        ))}
      </div>
    </div>
  )
}
