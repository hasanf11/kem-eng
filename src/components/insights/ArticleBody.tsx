import { RichText, type JSXConvertersFunction, LinkJSXConverter } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { getPathname } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import type { Insight } from '@/lib/insights/types'

/** Where a link to another admin document points on the site. */
const docPaths: Record<string, string> = { insights: '/insights', portfolio: '/projects' }

export function ArticleBody({ body, locale }: { body: Insight['body']; locale: Locale }) {
  if (body.kind === 'blocks') {
    return (
      <div className="article">
        {body.value.map((b, i) => {
          if (b.type === 'h2') return <h2 key={i}>{b.text}</h2>
          if (b.type === 'quote') return <blockquote key={i}><p>{b.text}</p></blockquote>
          if (b.type === 'ul') return <ul key={i}>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
          return <p key={i}>{b.text}</p>
        })}
      </div>
    )
  }
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    ...LinkJSXConverter({
      internalDocToHref: ({ linkNode }) => {
        const doc = linkNode.fields.doc
        const base = doc ? docPaths[doc.relationTo] : undefined
        const value = doc?.value
        const slug = value && typeof value === 'object' && 'slug' in value ? String(value.slug) : ''
        return base && slug ? getPathname({ locale, href: `${base}/${slug}` }) : getPathname({ locale, href: '/' })
      },
    }),
  })
  return <RichText className="article" data={body.value as SerializedEditorState} converters={converters} />
}
