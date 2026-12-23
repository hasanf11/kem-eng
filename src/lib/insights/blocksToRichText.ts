import type { ArticleBlock } from './types'

const base = { version: 1, format: '' as const, indent: 0, direction: null }
const text = (value: string) => ({ type: 'text', version: 1, text: value, format: 0, detail: 0, mode: 'normal', style: '' })
const paragraph = (value: string) => ({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: [text(value)] })

/** Turns the simple built-in text into the rich text edited in the admin. */
export function blocksToRichText(blocks: ArticleBlock[]) {
  const children = blocks.map((b) => {
    if (b.type === 'h2') return { ...base, type: 'heading', tag: 'h2', children: [text(b.text)] }
    if (b.type === 'quote') return { ...base, type: 'quote', children: [text(b.text)] }
    if (b.type === 'ul')
      return {
        ...base,
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        children: b.items.map((item, i) => ({ ...base, type: 'listitem', value: i + 1, children: [text(item)] })),
      }
    return paragraph(b.text)
  })
  return { root: { ...base, type: 'root', children } }
}
