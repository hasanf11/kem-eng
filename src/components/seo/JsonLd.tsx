/** Structured data for search engines. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so text from the admin cannot close the script tag.
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
