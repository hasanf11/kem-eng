import type { UIFieldServerComponent } from 'payload'
import { Fragment } from 'react'
import { roleOf } from '../access'
import { labels } from '../labels'
import { Avatar } from './Avatar'
import { ConvertRequestButton } from './ConvertRequestButton'

const copy = {
  en: { visitor: 'Visitor', email: 'Reply by email', call: 'Call', message: 'Message', answers: 'Details', files: 'Files', yes: 'Yes', no: 'No' },
  ar: { visitor: 'زائر', email: 'الرد بالبريد', call: 'اتصال', message: 'الرسالة', answers: 'التفاصيل', files: 'الملفات', yes: 'نعم', no: 'لا' },
  fr: { visitor: 'Visiteur', email: 'Répondre par e-mail', call: 'Appeler', message: 'Message', answers: 'Détails', files: 'Fichiers', yes: 'Oui', no: 'Non' },
}
type Lang = keyof typeof copy

/** Field names from the forms, as readable labels. */
function label(key: string, lang: Lang) {
  const text = key.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, (c) => c.toUpperCase())
  return lang === 'en' ? text : (labels[text]?.[lang] ?? text)
}

function show(v: unknown, lang: Lang): string {
  if (Array.isArray(v)) return v.map((x) => show(x, lang)).join(', ')
  if (typeof v === 'boolean') return v ? copy[lang].yes : copy[lang].no
  if (v && typeof v === 'object') return JSON.stringify(v)
  return String(v ?? '')
}

const hidden = new Set(['name', 'email', 'phone', 'company', 'message', 'files', 'turnstileToken', 'website', 'locale', 'consent', 'ndaAccepted'])

/** Readable summary of a website request for KEM staff: contact, answers, files and the next step. */
export const RequestOverview: UIFieldServerComponent = ({ data, id, i18n, user }) => {
  if (!data || !id) return null
  const lang: Lang = i18n.language === 'ar' || i18n.language === 'fr' ? i18n.language : 'en'
  const c = copy[lang]
  const details = (data.details ?? {}) as Record<string, unknown>
  const rows = Object.entries(details).filter(([k, v]) => !hidden.has(k) && v !== '' && v !== null && v !== undefined && !(Array.isArray(v) && !v.length))
  const files = (data.files ?? []) as { name: string; size: number }[]
  const phone = typeof data.phone === 'string' ? data.phone : ''
  const role = roleOf(user)
  const canConvert = (role === 'admin' || role === 'manager') && !data.client && ['start-project', 'check-design', 'tender', 'report', 'submittals', 'contact'].includes(data.type)

  return (
    <div className="kem-request">
      <div className="kem-box">
        <div className="kem-request__who">
          <Avatar name={data.name || c.visitor} />
          <div>
            <h3>{data.name || c.visitor}</h3>
            <p className="kem-muted">
              {[data.company, data.email, phone].filter(Boolean).map((x, i) => (
                <Fragment key={i}>
                  {i ? ' · ' : ''}
                  <bdi className="kem-nowrap">{x}</bdi>
                </Fragment>
              ))}
            </p>
          </div>
        </div>
        <div className="kem-request__ways">
          {data.email && <a href={`mailto:${data.email}?subject=${encodeURIComponent(`Re: ${data.summary ?? ''}`)}`}>{c.email}</a>}
          {phone && <a href={`tel:${phone.replace(/[^+0-9]/g, '')}`}>{c.call}</a>}
          {phone && (
            <a href={`https://wa.me/${phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          )}
        </div>
        {data.message && (
          <>
            <h4>{c.message}</h4>
            <p className="kem-request__message" dir="auto">{data.message}</p>
          </>
        )}
      </div>

      {rows.length > 0 && (
        <div className="kem-box">
          <h4>{c.answers}</h4>
          <dl className="kem-request__answers">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{label(k, lang)}</dt>
                <dd dir="auto">{show(v, lang)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {files.length > 0 && (
        <div className="kem-box">
          <h4>{c.files}</h4>
          <ul className="kem-request__files">
            {files.map((f, i) => (
              <li key={i}>
                <a href={`/api/admin/request-files/${id}/${i}`}>{f.name}</a>
                <span className="kem-muted">{f.size > 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round((f.size ?? 0) / 1024))} KB`}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {canConvert && <ConvertRequestButton id={String(id)} />}
    </div>
  )
}
