import type { ServerProps } from 'payload'
import { roleOf } from '../access'

const copy = {
  en: {
    status: { new: 'New', review: 'In review', quoted: 'Quoted', progress: 'In progress', done: 'Done', closed: 'Closed' } as Record<string, string>,
    morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
    eyebrow: 'KEM Engineering · Admin', viewSite: 'View website',
    note: 'Here is what needs your attention today.',
    editorNote: "Keep the website's projects, photos and details up to date.",
    fresh: 'New requests', overdue: 'Overdue submittals', active: 'Active client projects',
    latest: 'Latest requests', all: 'All requests', empty: 'No requests yet. New ones from the website forms appear here.',
    quick: 'Quick actions', content: 'Website content',
    addProject: ['Add a project', 'Show new work on the website'], article: ['Write an article', 'Publish to Insights'],
    settings: ['Site settings', 'Contact details and figures'], rates: ['Calculator rates', 'Fees and cost ranges'],
    gallery: ['Projects gallery', 'Add or update the projects shown on the website'], media: ['Media', 'Photos and drawings used on the website'],
    settingsEditor: ['Site settings', 'Contact details, figures and partners'],
  },
  ar: {
    status: { new: 'جديد', review: 'قيد المراجعة', quoted: 'تم التسعير', progress: 'قيد التنفيذ', done: 'منجز', closed: 'مغلق' } as Record<string, string>,
    morning: 'صباح الخير', afternoon: 'نهارك سعيد', evening: 'مساء الخير',
    eyebrow: 'KEM Engineering · لوحة التحكم', viewSite: 'عرض الموقع',
    note: 'هذا ما يحتاج إلى انتباهك اليوم.',
    editorNote: 'حافظ على تحديث مشاريع الموقع وصوره وبياناته.',
    fresh: 'طلبات جديدة', overdue: 'مستندات متأخرة', active: 'مشاريع عملاء جارية',
    latest: 'أحدث الطلبات', all: 'كل الطلبات', empty: 'لا توجد طلبات بعد. ستظهر هنا الطلبات الجديدة من نماذج الموقع.',
    quick: 'إجراءات سريعة', content: 'محتوى الموقع',
    addProject: ['إضافة مشروع', 'اعرض عملًا جديدًا على الموقع'], article: ['كتابة مقال', 'انشر في المقالات'],
    settings: ['إعدادات الموقع', 'بيانات التواصل والأرقام'], rates: ['أسعار الحاسبات', 'الأتعاب ونطاقات الكلفة'],
    gallery: ['معرض المشاريع', 'أضف أو حدّث المشاريع المعروضة على الموقع'], media: ['الوسائط', 'الصور والمخططات المستخدمة على الموقع'],
    settingsEditor: ['إعدادات الموقع', 'بيانات التواصل والأرقام والشركاء'],
  },
  fr: {
    status: { new: 'Nouveau', review: 'En revue', quoted: 'Devis envoyé', progress: 'En cours', done: 'Terminé', closed: 'Clôturé' } as Record<string, string>,
    morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir',
    eyebrow: 'KEM Engineering · Administration', viewSite: 'Voir le site',
    note: 'Voici ce qui demande votre attention aujourd’hui.',
    editorNote: 'Tenez à jour les projets, photos et informations du site.',
    fresh: 'Nouvelles demandes', overdue: 'Documents en retard', active: 'Projets clients en cours',
    latest: 'Dernières demandes', all: 'Toutes les demandes', empty: 'Aucune demande pour l’instant. Les nouvelles demandes des formulaires du site apparaîtront ici.',
    quick: 'Actions rapides', content: 'Contenu du site',
    addProject: ['Ajouter un projet', 'Montrer un nouveau projet sur le site'], article: ['Écrire un article', 'Publier dans Articles'],
    settings: ['Paramètres du site', 'Coordonnées et chiffres'], rates: ['Tarifs des calculateurs', 'Honoraires et fourchettes de coûts'],
    gallery: ['Galerie de projets', 'Ajouter ou modifier les projets du site'], media: ['Médias', 'Photos et plans utilisés sur le site'],
    settingsEditor: ['Paramètres du site', 'Coordonnées, chiffres et partenaires'],
  },
}
type Copy = (typeof copy)['en']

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

function greeting(c: Copy) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Beirut' }).format(new Date()))
  return hour < 12 ? c.morning : hour < 18 ? c.afternoon : c.evening
}

function Welcome({ name, note, c }: { name?: string | null; note: string; c: Copy }) {
  const first = name?.trim().split(/\s+/)[0]
  return (
    <div className="kem-dash__welcome">
      <div>
        <p className="kem-dash__eyebrow">{c.eyebrow}</p>
        <h1 className="kem-dash__title">
          {greeting(c)}
          {first ? `${c === copy.ar ? '،' : ','} ${first}` : ''}
        </h1>
        <p className="kem-dash__note">{note}</p>
      </div>
      <a className="kem-dash__site" href="/" target="_blank" rel="noopener noreferrer">
        {c.viewSite} <Icon name="arrow" />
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
export async function Dashboard({ payload, user, i18n }: ServerProps) {
  const role = roleOf(user)
  if (!role) return null
  const lang = (i18n?.language ?? 'en') as keyof typeof copy
  const c = copy[lang] ?? copy.en
  const name = (user as { name?: string | null } | undefined)?.name
  if (role === 'editor') return <EditorHome name={name} c={c} />

  const today = new Date().toISOString()
  const as = { user, overrideAccess: false } as const
  const [fresh, overdue, active, latest] = await Promise.all([
    payload.count({ collection: 'requests', where: { status: { equals: 'new' } }, ...as }),
    payload.count({ collection: 'submittals', where: { and: [{ status: { in: ['submitted', 'underReview'] } }, { dueOn: { less_than: today } }] }, ...as }),
    payload.count({ collection: 'client-projects', where: { status: { equals: 'active' } }, ...as }),
    payload.find({ collection: 'requests', sort: '-createdAt', limit: 6, depth: 0, select: { summary: true, type: true, status: true, createdAt: true }, ...as }),
  ])
  const stats: { label: string; value: number; href: string; icon: IconName; tone: 'teal' | 'amber' | 'slate' }[] = [
    { label: c.fresh, value: fresh.totalDocs, href: '/admin/collections/requests?where[status][equals]=new', icon: 'inbox', tone: 'teal' },
    { label: c.overdue, value: overdue.totalDocs, href: '/admin/collections/submittals?where[status][in]=submitted,underReview', icon: 'clock', tone: overdue.totalDocs > 0 ? 'amber' : 'slate' },
    { label: c.active, value: active.totalDocs, href: '/admin/collections/client-projects?where[status][equals]=active', icon: 'folder', tone: 'slate' },
  ]

  return (
    <div className="kem-dash">
      <Welcome name={name} note={c.note} c={c} />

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
          <h2 className="kem-dash__heading">{c.latest}</h2>
          <a className="kem-dash__more" href="/admin/collections/requests">
            {c.all}
          </a>
        </div>
        {latest.docs.length > 0 ? (
          <ul className="kem-dash__list">
            {latest.docs.map((r) => (
              <li key={r.id}>
                <a href={`/admin/collections/requests/${r.id}`}>
                  <span className="kem-dash__summary">{r.summary}</span>
                  <span className={`kem-dash__pill kem-dash__pill--${r.status}`}>{c.status[r.status] ?? r.status}</span>
                  <span className="kem-dash__date">{new Date(r.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-LB' : lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short' })}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="kem-dash__empty">{c.empty}</p>
        )}
      </section>

      <Actions
        title={c.quick}
        items={[
          { label: c.addProject[0], note: c.addProject[1], href: '/admin/collections/portfolio/create', icon: 'plus' },
          { label: c.article[0], note: c.article[1], href: '/admin/collections/insights/create', icon: 'pen' },
          { label: c.settings[0], note: c.settings[1], href: '/admin/globals/site-settings', icon: 'gear' },
          { label: c.rates[0], note: c.rates[1], href: '/admin/globals/calculator-rates', icon: 'calc' },
        ]}
      />
    </div>
  )
}

function EditorHome({ name, c }: { name?: string | null; c: Copy }) {
  return (
    <div className="kem-dash">
      <Welcome name={name} note={c.editorNote} c={c} />
      <Actions
        title={c.content}
        items={[
          { label: c.gallery[0], note: c.gallery[1], href: '/admin/collections/portfolio', icon: 'globe' },
          { label: c.media[0], note: c.media[1], href: '/admin/collections/media', icon: 'image' },
          { label: c.settingsEditor[0], note: c.settingsEditor[1], href: '/admin/globals/site-settings', icon: 'gear' },
        ]}
      />
    </div>
  )
}
