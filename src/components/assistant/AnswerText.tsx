import { Fragment, type ReactNode } from 'react'
import { Link } from '@/i18n/navigation'

/** Paths the assistant may link to; anything else is shown as plain text. */
const allowed = /^\/(services|projects|tools|start-project|contact|about|careers|portal|insights|faq|academy|legal)(\/[a-z0-9-/]*)?$/

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1]) out.push(<strong key={`${key}-${i++}`} className="font-semibold text-white">{m[1]}</strong>)
    else if (allowed.test(m[3])) {
      out.push(
        <Link key={`${key}-${i++}`} href={m[3]} className="font-semibold text-teal-soft underline underline-offset-2 hover:text-white">
          {m[2]}
        </Link>,
      )
    } else out.push(m[2])
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Renders the small subset of Markdown the assistant uses: paragraphs, lists, bold and site links. */
export function AnswerText({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/)
  return (
    <>
      {blocks.map((block, b) => {
        const lines = block.split('\n').filter((l) => l.trim())
        if (!lines.length) return null
        const bullet = lines.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l))
        if (bullet) {
          const ordered = /^\s*\d/.test(lines[0])
          const items = lines.map((l, i) => <li key={i}>{inline(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''), `${b}-${i}`)}</li>)
          return ordered ? (
            <ol key={b} className="list-decimal space-y-1 ps-5">{items}</ol>
          ) : (
            <ul key={b} className="list-disc space-y-1 ps-5">{items}</ul>
          )
        }
        return (
          <p key={b}>
            {lines.map((l, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {inline(l.replace(/^#+\s*/, ''), `${b}-${i}`)}
              </Fragment>
            ))}
          </p>
        )
      })}
    </>
  )
}
