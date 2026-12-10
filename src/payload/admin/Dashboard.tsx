import type { ServerProps } from 'payload'
import { roleOf } from '../access'

const statusLabels: Record<string, string> = {
  new: 'New',
  review: 'In review',
  quoted: 'Quoted',
  progress: 'In progress',
  done: 'Done',
  closed: 'Closed',
}

type IconName = 'inbox' | 'clock' | 'folder' | 'plus' | 'pen' | 'gear' | 'calc' | 'globe' | 'image' | 'arrow'

const paths: Record<IconName, string> = {
  inbox: 'M4 13h4l1.5 3h5L16 13h4M5.5 6h13L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-5z',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  folder: 'M3.5 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z',
  plus: 'M12 5v14M5 12h14',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7 7 0 0 1-1.9 1.1L15 20.5h-4l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-2-3.4 1.6-1.2a7 7 0 0 1 0-2.9L3 9.4l2-3.4 1.9.7a7 7 0 0 1 1.9-1.1L9 3.5h4l.3 2.1a7 7 0 0 1 1.9 1.1l1.9-.7 2 3.4-1.6 1.2a7 7 0 0 1 0 2.9z',
  calc: 'M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zM8.5 7h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.5 12h17M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  image: 'M5 4.5h14A1.5 1.5 0 0 1 20.5 6v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5zM3.5 16l5-5 4 4 2.5-2.5 5.5 5.5M15.5 9h.01',
  arrow: 'M7 17 17 7M9 7h8v8',
}

function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

function greeting() {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Beirut' }).format(new Date()))
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

function Welcome({ name, note }: { name?: string | null; note: string }) {
  const first = name?.trim().split(/\s+/)[0]
  return (
    <div className="kem-dash__welcome">
      <div>
        <p className="kem-dash__eyebrow">KEM Engineering · Admin</p>
        <h1 className="kem-dash__title">
          {greeting()}
          {first ? `, ${first}` : ''}
        </h1>
        <p className="kem-dash__note">{note}</p>
      </div>
      <a className="kem-dash__site" href="/" target="_blank" rel="noopener noreferrer">
        View website <Icon name="arrow" />
      </a>
    </div>
  )
}

type Action = { label: string; note: string; href: string; icon: IconName }

function Actions({ title, items }: { title: string; items: Action[] }) {
  return (
    <section className="kem-dash__section">
      <h2 className="kem-dash__heading">{title}</h2>
      <div className="kem-dash__actions">
        {items.map((a) => (
          <a key={a.href} href={a.href} className="kem-dash__action">
            <span className="kem-dash__icon">
              <Icon name={a.icon} />
            </span>
            <span>
              <span className="kem-dash__action-label">{a.label}</span>
              <span className="kem-dash__action-note">{a.note}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}

/** Admin home: a greeting, what needs attention today and quick links. */
export async function Dashboard({ payload, user }: ServerProps) {
  const role = roleOf(user)
  if (!role) return null
  const name = (user as { name?: string | null } | undefined)?.name
  if (role === 'editor') return <EditorHome name={name} />

  const today = new Date().toISOString()
  const as = { user, overrideAccess: false } as const
  const [fresh, overdue, active, latest] = await Promise.all([
    payload.count({ collection: 'requests', where: { status: { equals: 'new' } }, ...as }),
    payload.count({ collection: 'submittals', where: { and: [{ status: { in: ['submitted', 'underReview'] } }, { dueOn: { less_than: today } }] }, ...as }),
    payload.count({ collection: 'client-projects', where: { status: { equals: 'active' } }, ...as }),
    payload.find({ collection: 'requests', sort: '-createdAt', limit: 6, depth: 0, select: { summary: true, type: true, status: true, createdAt: true }, ...as }),
  ])
  const stats: { label: string; value: number; href: string; icon: IconName; tone: 'teal' | 'amber' | 'slate' }[] = [
    { label: 'New requests', value: fresh.totalDocs, href: '/admin/collections/requests?where[status][equals]=new', icon: 'inbox', tone: 'teal' },
    { label: 'Overdue submittals', value: overdue.totalDocs, href: '/admin/collections/submittals?where[status][in]=submitted,underReview', icon: 'clock', tone: overdue.totalDocs > 0 ? 'amber' : 'slate' },
    { label: 'Active client projects', value: active.totalDocs, href: '/admin/collections/client-projects?where[status][equals]=active', icon: 'folder', tone: 'slate' },
  ]

  return (
    <div className="kem-dash">
      <Welcome name={name} note="Here is what needs your attention today." />

      <div className="kem-dash__stats">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className={`kem-dash__stat kem-dash__stat--${s.tone}`}>
            <span className="kem-dash__icon">
              <Icon name={s.icon} />
            </span>
            <span className="kem-dash__value">{s.value}</span>
            <span className="kem-dash__label">{s.label}</span>
          </a>
        ))}
      </div>

      <section className="kem-dash__section">
        <div className="kem-dash__row">
          <h2 className="kem-dash__heading">Latest requests</h2>
          <a className="kem-dash__more" href="/admin/collections/requests">
            All requests
          </a>
        </div>
        {latest.docs.length > 0 ? (
          <ul className="kem-dash__list">
            {latest.docs.map((r) => (
              <li key={r.id}>
                <a href={`/admin/collections/requests/${r.id}`}>
                  <span className="kem-dash__summary">{r.summary}</span>
                  <span className={`kem-dash__pill kem-dash__pill--${r.status}`}>{statusLabels[r.status] ?? r.status}</span>
                  <span className="kem-dash__date">{new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="kem-dash__empty">No requests yet. New ones from the website forms appear here.</p>
        )}
      </section>

      <Actions
        title="Quick actions"
        items={[
          { label: 'Add a project', note: 'Show new work on the website', href: '/admin/collections/portfolio/create', icon: 'plus' },
          { label: 'Write an article', note: 'Publish to Insights', href: '/admin/collections/insights/create', icon: 'pen' },
          { label: 'Site settings', note: 'Contact details and figures', href: '/admin/globals/site-settings', icon: 'gear' },
          { label: 'Calculator rates', note: 'Fees and cost ranges', href: '/admin/globals/calculator-rates', icon: 'calc' },
        ]}
      />
    </div>
  )
}

function EditorHome({ name }: { name?: string | null }) {
  return (
    <div className="kem-dash">
      <Welcome name={name} note="Keep the website's projects, photos and details up to date." />
      <Actions
        title="Website content"
        items={[
          { label: 'Projects gallery', note: 'Add or update the projects shown on the website', href: '/admin/collections/portfolio', icon: 'globe' },
          { label: 'Media', note: 'Photos and drawings used on the website', href: '/admin/collections/media', icon: 'image' },
          { label: 'Site settings', note: 'Contact details, figures and partners', href: '/admin/globals/site-settings', icon: 'gear' },
        ]}
      />
    </div>
  )
}
