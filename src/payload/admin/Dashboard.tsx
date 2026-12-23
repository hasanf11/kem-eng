import type { Payload, ServerProps, TypedUser } from 'payload'
import { labels } from '../labels'
import { roleOf } from '../access'
import { Avatar } from './Avatar'

type Lang = 'en' | 'ar' | 'fr'

const copy = {
  en: {
    morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
    viewSite: 'View website',
    note: 'Here is what needs your attention today.',
    calm: 'Nothing is waiting. Everything is up to date.',
    editorNote: "Keep the website's projects, photos and details up to date.",
    fresh: 'New requests', open: 'Requests in progress', overdue: 'Overdue submittals', active: 'Active client projects',
    latest: 'Latest requests', all: 'View all', empty: 'No requests yet. New ones from the website forms appear here.',
    due: 'Submittals waiting for an answer', dueEmpty: 'No submittals are waiting.', late: 'Overdue', dueOn: 'Due',
    projects: 'Client projects', projectsEmpty: 'No active client projects. Open a request and choose “Create client and project”, or add one.', addClient: 'Add a client project',
    website: 'Website content', drafts: (n: number) => (n === 1 ? '1 draft' : `${n} drafts`), liveAll: 'All published',
    quick: 'Quick actions',
    items: { portfolio: 'Projects', insights: 'Articles', faqs: 'Questions', 'legal-pages': 'Legal pages', 'academy-reels': 'Academy' },
    actions: { project: 'Add a project', article: 'Write an article', photo: 'Upload photos', submittal: 'Add a submittal', document: 'Share a document', settings: 'Site settings', rates: 'Calculator rates' },
  },
  ar: {
    morning: 'صباح الخير', afternoon: 'نهارك سعيد', evening: 'مساء الخير',
    viewSite: 'عرض الموقع',
    note: 'هذا ما يحتاج إلى انتباهك اليوم.',
    calm: 'لا شيء بالانتظار. كل شيء محدّث.',
    editorNote: 'حافظ على تحديث مشاريع الموقع وصوره وبياناته.',
    fresh: 'طلبات جديدة', open: 'طلبات قيد المتابعة', overdue: 'مستندات متأخرة', active: 'مشاريع عملاء جارية',
    latest: 'أحدث الطلبات', all: 'عرض الكل', empty: 'لا توجد طلبات بعد. ستظهر هنا الطلبات الجديدة من نماذج الموقع.',
    due: 'مستندات بانتظار الرد', dueEmpty: 'لا توجد مستندات بالانتظار.', late: 'متأخر', dueOn: 'الموعد',
    projects: 'مشاريع العملاء', projectsEmpty: 'لا توجد مشاريع جارية. افتح طلبًا واختر «إنشاء عميل ومشروع»، أو أضف مشروعًا.', addClient: 'إضافة مشروع عميل',
    website: 'محتوى الموقع', drafts: (n: number) => `مسودات: ${n}`, liveAll: 'كلها منشورة',
    quick: 'إجراءات سريعة',
    items: { portfolio: 'المشاريع', insights: 'المقالات', faqs: 'الأسئلة', 'legal-pages': 'الصفحات القانونية', 'academy-reels': 'الأكاديمية' },
    actions: { project: 'إضافة مشروع', article: 'كتابة مقال', photo: 'رفع صور', submittal: 'إضافة مستند للاعتماد', document: 'مشاركة ملف', settings: 'إعدادات الموقع', rates: 'أسعار الحاسبات' },
  },
  fr: {
    morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir',
    viewSite: 'Voir le site',
    note: 'Voici ce qui demande votre attention aujourd’hui.',
    calm: 'Rien en attente. Tout est à jour.',
    editorNote: 'Tenez à jour les projets, photos et informations du site.',
    fresh: 'Nouvelles demandes', open: 'Demandes en cours', overdue: 'Documents en retard', active: 'Projets clients en cours',
    latest: 'Dernières demandes', all: 'Tout voir', empty: 'Aucune demande pour l’instant. Les nouvelles demandes des formulaires du site apparaîtront ici.',
    due: 'Documents en attente de réponse', dueEmpty: 'Aucun document en attente.', late: 'En retard', dueOn: 'Échéance',
    projects: 'Projets clients', projectsEmpty: 'Aucun projet en cours. Ouvrez une demande et choisissez « Créer le client et le projet », ou ajoutez-en un.', addClient: 'Ajouter un projet client',
    website: 'Contenu du site', drafts: (n: number) => (n === 1 ? '1 brouillon' : `${n} brouillons`), liveAll: 'Tout est publié',
    quick: 'Actions rapides',
    items: { portfolio: 'Projets', insights: 'Articles', faqs: 'Questions', 'legal-pages': 'Pages légales', 'academy-reels': 'Académie' },
    actions: { project: 'Ajouter un projet', article: 'Écrire un article', photo: 'Ajouter des photos', submittal: 'Ajouter un document à approuver', document: 'Partager un fichier', settings: 'Paramètres du site', rates: 'Tarifs des calculateurs' },
  },
}
type Copy = (typeof copy)['en']

type IconName = 'inbox' | 'progress' | 'clock' | 'folder' | 'plus' | 'pen' | 'gear' | 'calc' | 'image' | 'check' | 'file' | 'arrow'

const paths: Record<IconName, string> = {
  inbox: 'M4 13h4l1.5 3h5L16 13h4M5.5 6h13L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-5z',
  progress: 'M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  folder: 'M3.5 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z',
  plus: 'M12 5v14M5 12h14',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  calc: 'M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zM8.5 7h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  image: 'M5 4.5h14A1.5 1.5 0 0 1 20.5 6v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5zM3.5 16l5-5 4 4 2.5-2.5 5.5 5.5M15.5 9h.01',
  check: 'M9 12l2 2 4-4M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z',
  file: 'M13.5 3.5V8H18M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z',
  arrow: 'M7 17 17 7M9 7h8v8',
}

function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

const zone = 'Asia/Beirut'
const dateLocale = { en: 'en-GB', ar: 'ar-LB-u-nu-latn', fr: 'fr-FR' }
const shortDate = (iso: string, lang: Lang) => new Date(iso).toLocaleDateString(dateLocale[lang], { day: 'numeric', month: 'short', timeZone: zone })
const dayIn = (d: Date) => Date.parse(`${new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(d)}T00:00:00Z`) / 864e5

/** "today", "yesterday", "3 days ago"; the date itself after a week. */
function when(iso: string, lang: Lang) {
  const days = dayIn(new Date(iso)) - dayIn(new Date())
  return Math.abs(days) < 7 ? new Intl.RelativeTimeFormat(dateLocale[lang], { numeric: 'auto' }).format(days, 'day') : shortDate(iso, lang)
}

/** An option's label in the admin language. */
const word = (label: string, lang: Lang) => (lang === 'en' ? label : (labels[label]?.[lang] ?? label))
const statusLabel: Record<string, string> = { new: 'New', review: 'In review', quoted: 'Quoted', progress: 'In progress', done: 'Done', closed: 'Closed' }
const statusTone: Record<string, string> = { new: 'teal', review: 'amber', quoted: 'amber', progress: 'blue', done: 'green' }
const typeLabel: Record<string, string> = {
  contact: 'Contact message', 'start-project': 'Start a project', careers: 'Job application', 'check-design': 'Check My Design',
  tender: 'Tender evaluation', report: 'Independent engineering report', submittals: 'Submittals & approval',
}
const phaseLabel = (v: string) => v.charAt(0).toUpperCase() + v.slice(1)

function Hero({ name, note, c, lang }: { name?: string | null; note: string; c: Copy; lang: Lang }) {
  const now = new Date()
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: zone }).format(now))
  const first = name?.trim().split(/\s+/)[0]
  return (
    <header className="kem-hero">
      <div>
        <p className="kem-hero__date">{now.toLocaleDateString(dateLocale[lang], { weekday: 'long', day: 'numeric', month: 'long', timeZone: zone })}</p>
        <h1 className="kem-hero__title">
          {hour < 12 ? c.morning : hour < 18 ? c.afternoon : c.evening}
          {first ? `${lang === 'ar' ? '،' : ','} ${first}` : ''}
        </h1>
        <p className="kem-hero__note">{note}</p>
      </div>
      <a className="kem-hero__site" href="/" target="_blank" rel="noopener noreferrer">
        {c.viewSite} <Icon name="arrow" />
      </a>
    </header>
  )
}

function Panel({ title, more, className, children }: { title: string; more?: { label: string; href: string }; className?: string; children: React.ReactNode }) {
  return (
    <section className={`kem-panel${className ? ` ${className}` : ''}`}>
      <div className="kem-panel__head">
        <h2>{title}</h2>
        {more && <a href={more.href}>{more.label}</a>}
      </div>
      {children}
    </section>
  )
}

type Action = { key: keyof Copy['actions']; href: string; icon: IconName }
const newIn = (slug: string) => `/admin/collections/${slug}/create`

function QuickActions({ c, items }: { c: Copy; items: Action[] }) {
  return (
    <Panel title={c.quick}>
      <div className="kem-quick">
        {items.map((a) => (
          <a key={a.key} href={a.href}>
            <span className="kem-icon">
              <Icon name={a.icon} />
            </span>
            {c.actions[a.key]}
          </a>
        ))}
      </div>
    </Panel>
  )
}

type Content = { slug: keyof Copy['items']; total: number; drafts: number }

async function websiteContent(payload: Payload, user: TypedUser): Promise<Content[]> {
  const slugs = Object.keys(copy.en.items) as Content['slug'][]
  return Promise.all(
    slugs.map(async (slug) => {
      const as = { collection: slug, user, overrideAccess: false } as const
      const [all, drafts] = await Promise.all([payload.count(as), payload.count({ ...as, where: { _status: { equals: 'draft' } } })])
      return { slug, total: all.totalDocs, drafts: drafts.totalDocs }
    }),
  )
}

function WebsitePanel({ c, content }: { c: Copy; content: Content[] }) {
  return (
    <Panel title={c.website}>
      <ul className="kem-content">
        {content.map((x) => (
          <li key={x.slug}>
            <a href={`/admin/collections/${x.slug}`}>
              <span>{c.items[x.slug]}</span>
              <span className={x.drafts ? 'kem-pill kem-pill--amber' : 'kem-muted'}>{x.drafts ? c.drafts(x.drafts) : x.total ? c.liveAll : '—'}</span>
              <strong>{x.total}</strong>
            </a>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

/** Admin home: what needs attention, the work in progress and the website content. */
export async function Dashboard({ payload, user, i18n }: ServerProps) {
  const role = roleOf(user)
  if (!role || !user) return null
  const lang: Lang = i18n?.language === 'ar' || i18n?.language === 'fr' ? i18n.language : 'en'
  const c: Copy = copy[lang]
  const name = (user as { name?: string | null }).name

  if (role === 'editor') {
    return (
      <div className="kem-dash">
        <Hero name={name} note={c.editorNote} c={c} lang={lang} />
        <div className="kem-dash__pair">
          <WebsitePanel c={c} content={await websiteContent(payload, user)} />
          <QuickActions
            c={c}
            items={[
              { key: 'project', href: newIn('portfolio'), icon: 'plus' },
              { key: 'article', href: newIn('insights'), icon: 'pen' },
              { key: 'photo', href: newIn('media'), icon: 'image' },
              { key: 'settings', href: '/admin/globals/site-settings', icon: 'gear' },
            ]}
          />
        </div>
      </div>
    )
  }

  const today = new Date().toISOString()
  const as = { user, overrideAccess: false } as const
  const manages = role !== 'engineer'
  const waiting = { status: { in: ['submitted', 'underReview'] } }
  const [fresh, open, overdue, latest, due, projects, content] = await Promise.all([
    payload.count({ collection: 'requests', where: { status: { equals: 'new' } }, ...as }),
    payload.count({ collection: 'requests', where: { status: { in: ['review', 'quoted', 'progress'] } }, ...as }),
    payload.count({ collection: 'submittals', where: { and: [waiting, { dueOn: { less_than: today } }] }, ...as }),
    payload.find({ collection: 'requests', sort: '-createdAt', limit: 6, depth: 0, select: { summary: true, name: true, type: true, status: true, createdAt: true }, ...as }),
    payload.find({ collection: 'submittals', sort: 'dueOn', limit: 5, depth: 1, where: waiting, select: { number: true, title: true, project: true, dueOn: true }, ...as }),
    payload.find({ collection: 'client-projects', sort: '-updatedAt', limit: 5, depth: 1, where: { status: { equals: 'active' } }, select: { title: true, client: true, currentPhase: true, phases: true }, ...as }),
    manages ? websiteContent(payload, user) : null,
  ])
  const stats: { label: string; value: number; href: string; icon: IconName; tone: 'teal' | 'blue' | 'amber' | 'slate' }[] = [
    { label: c.fresh, value: fresh.totalDocs, href: '/admin/collections/requests?where[status][equals]=new', icon: 'inbox', tone: fresh.totalDocs ? 'teal' : 'slate' },
    { label: c.open, value: open.totalDocs, href: '/admin/collections/requests?where[status][in]=review,quoted,progress', icon: 'progress', tone: 'blue' },
    { label: c.overdue, value: overdue.totalDocs, href: '/admin/collections/submittals?where[status][in]=submitted,underReview&sort=dueOn', icon: 'clock', tone: overdue.totalDocs ? 'amber' : 'slate' },
    { label: c.active, value: projects.totalDocs, href: '/admin/collections/client-projects?where[status][equals]=active', icon: 'folder', tone: 'slate' },
  ]
  const actions: Action[] = manages
    ? [
        { key: 'project', href: newIn('portfolio'), icon: 'plus' },
        { key: 'article', href: newIn('insights'), icon: 'pen' },
        { key: 'submittal', href: newIn('submittals'), icon: 'check' },
        { key: 'document', href: newIn('client-files'), icon: 'file' },
        { key: 'settings', href: '/admin/globals/site-settings', icon: 'gear' },
        { key: 'rates', href: '/admin/globals/calculator-rates', icon: 'calc' },
      ]
    : [
        { key: 'submittal', href: newIn('submittals'), icon: 'check' },
        { key: 'document', href: newIn('client-files'), icon: 'file' },
      ]

  return (
    <div className="kem-dash">
      <Hero name={name} note={fresh.totalDocs + overdue.totalDocs ? c.note : c.calm} c={c} lang={lang} />

      <div className="kem-stats">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className={`kem-stat kem-stat--${s.tone}`}>
            <span className="kem-icon">
              <Icon name={s.icon} />
            </span>
            <span className="kem-stat__value">{s.value}</span>
            <span className="kem-stat__label">{s.label}</span>
          </a>
        ))}
      </div>

      <div className="kem-dash__columns">
        <div className="kem-dash__main">
          <Panel title={c.latest} more={{ label: c.all, href: '/admin/collections/requests' }}>
            {latest.docs.length ? (
              <ul className="kem-list">
                {latest.docs.map((r) => (
                  <li key={r.id}>
                    <a href={`/admin/collections/requests/${r.id}`}>
                      <Avatar name={r.name || r.summary} />
                      <span className="kem-list__text">
                        <strong>{r.summary}</strong>
                        <small>
                          {word(typeLabel[r.type] ?? r.type, lang)} · {when(r.createdAt, lang)}
                        </small>
                      </span>
                      <span className={`kem-pill kem-pill--${statusTone[r.status] ?? 'slate'}`}>{word(statusLabel[r.status] ?? r.status, lang)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="kem-empty">{c.empty}</p>
            )}
          </Panel>

          <Panel title={c.projects} more={projects.docs.length ? { label: c.all, href: '/admin/collections/client-projects' } : undefined}>
            {projects.docs.length ? (
              <ul className="kem-list">
                {projects.docs.map((p) => {
                  const phases = p.phases ?? []
                  const progress = phases.length ? Math.round(phases.reduce((sum, x) => sum + (x.status === 'done' ? 100 : (x.progress ?? 0)), 0) / phases.length) : 0
                  const phase = word(phaseLabel(p.currentPhase), lang)
                  return (
                    <li key={p.id}>
                      <a href={`/admin/collections/client-projects/${p.id}`}>
                        <span className="kem-list__text">
                          <strong>{p.title}</strong>
                          <small>
                            {p.client && typeof p.client === 'object' ? `${p.client.name} · ` : ''}
                            {phase}
                          </small>
                        </span>
                        <span className="kem-meter" role="meter" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={p.title}>
                          <span style={{ width: `${progress}%` }} />
                        </span>
                        <span className="kem-meter__value">{progress}%</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="kem-empty">
                {c.projectsEmpty}
                {manages && (
                  <>
                    {' '}
                    <a href={newIn('client-projects')}>{c.addClient}</a>
                  </>
                )}
              </p>
            )}
          </Panel>
        </div>

        <div className="kem-dash__side">
          <Panel title={c.due} more={due.docs.length ? { label: c.all, href: '/admin/collections/submittals?where[status][in]=submitted,underReview&sort=dueOn' } : undefined}>
            {due.docs.length ? (
              <ul className="kem-list">
                {due.docs.map((s) => {
                  const late = Boolean(s.dueOn && s.dueOn < today)
                  return (
                    <li key={s.id}>
                      <a href={`/admin/collections/submittals/${s.id}`}>
                        <span className="kem-list__text">
                          <strong>{s.title}</strong>
                          <small>
                            {s.number}
                            {s.project && typeof s.project === 'object' ? ` · ${s.project.title}` : ''}
                          </small>
                        </span>
                        {s.dueOn && (
                          <span className={`kem-pill kem-pill--${late ? 'red' : 'slate'}`}>
                            {late ? c.late : c.dueOn} · {shortDate(s.dueOn, lang)}
                          </span>
                        )}
                      </a>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="kem-empty">{c.dueEmpty}</p>
            )}
          </Panel>
          <QuickActions c={c} items={actions} />
          {content && <WebsitePanel c={c} content={content} />}
        </div>
      </div>
    </div>
  )
}
