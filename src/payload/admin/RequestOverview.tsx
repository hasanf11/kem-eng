import type { UIFieldServerComponent } from 'payload'
import { ConvertRequestButton } from './ConvertRequestButton'

const box: React.CSSProperties = { border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: '16px 20px', marginBottom: 20, background: 'var(--theme-elevation-50)' }
const th: React.CSSProperties = { width: '30%', textAlign: 'start', padding: '6px 12px 6px 0', color: 'var(--theme-elevation-500)', fontWeight: 400, verticalAlign: 'top', whiteSpace: 'nowrap' }
const td: React.CSSProperties = { padding: '6px 0', whiteSpace: 'pre-wrap' }

/** Field names from the forms, as readable labels. */
function label(key: string) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
}

function show(v: unknown) {
  if (Array.isArray(v)) return v.join(', ')
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  if (v && typeof v === 'object') return JSON.stringify(v)
  return String(v ?? '')
}

const hidden = new Set(['name', 'email', 'phone', 'company', 'message', 'files', 'turnstileToken', 'website', 'locale', 'consent', 'ndaAccepted'])

/** Readable summary of a website request for KEM staff: contact, answers, files and the next step. */
export const RequestOverview: UIFieldServerComponent = ({ data, id }) => {
  if (!data || !id) return null
  const details = (data.details ?? {}) as Record<string, unknown>
  const rows = Object.entries(details).filter(([k, v]) => !hidden.has(k) && v !== '' && v !== null && v !== undefined && !(Array.isArray(v) && !v.length))
  const files = (data.files ?? []) as { name: string; size: number }[]
  const phone = typeof data.phone === 'string' ? data.phone : ''
  const canConvert = !data.client && ['start-project', 'check-design', 'tender', 'report', 'submittals', 'contact'].includes(data.type)

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={box}>
        <h3 style={{ margin: '0 0 10px' }}>{data.name || 'Visitor'}</h3>
        <p style={{ margin: '2px 0' }}>{data.company}</p>
        {data.email && (
          <p style={{ margin: '2px 0' }}>
            <a href={`mailto:${data.email}?subject=${encodeURIComponent(`Re: ${data.summary ?? ''}`)}`}>{data.email}</a>
          </p>
        )}
        {phone && (
          <p style={{ margin: '2px 0' }}>
            <a href={`tel:${phone.replace(/[^+0-9]/g, '')}`}>{phone}</a> ·{' '}
            <a href={`https://wa.me/${phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </p>
        )}
        {data.message && <p style={{ marginTop: 12, whiteSpace: 'pre-wrap' }}>{data.message}</p>}
      </div>

      {rows.length > 0 && (
        <div style={box}>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              {rows.map(([k, v]) => (
                <tr key={k}>
                  <th style={th}>{label(k)}</th>
                  <td style={td}>{show(v)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {files.length > 0 && (
        <div style={box}>
          <h4 style={{ margin: '0 0 8px' }}>Files</h4>
          <ul style={{ margin: 0, paddingInlineStart: 18 }}>
            {files.map((f, i) => (
              <li key={i} style={{ margin: '4px 0' }}>
                <a href={`/api/admin/request-files/${id}/${i}`}>{f.name}</a> <span style={{ color: 'var(--theme-elevation-500)' }}>({Math.max(1, Math.round((f.size ?? 0) / 1024))} KB)</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {canConvert && <ConvertRequestButton id={String(id)} />}
    </div>
  )
}
