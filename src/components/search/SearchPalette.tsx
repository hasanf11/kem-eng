'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@/components/ui/Icon'
import { useRouter } from '@/i18n/navigation'
import { cn } from '@/lib/cn'
import type { SearchItem } from '@/lib/content/searchIndex'

function score(item: SearchItem, terms: string[]) {
  let total = 0
  for (const term of terms) {
    if (item.code && item.code.toLowerCase().startsWith(term)) total += 10
    else if (item.title.toLowerCase().startsWith(term)) total += 6
    else if (item.title.toLowerCase().includes(term)) total += 4
    else if (item.text.includes(term)) total += 1
    else return 0
  }
  return total + (item.kind === 'discipline' ? 0.5 : 0)
}

export function searchItems(items: SearchItem[], query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  return items
    .map((it) => ({ it, s: score(it, terms) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 12)
    .map((x) => x.it)
}

/** Site search: disciplines, the 49 systems and main pages. */
export function SearchPalette({
  items,
  triggerClassName,
  label,
  shortcut = false,
}: {
  items: SearchItem[]
  triggerClassName?: string
  label?: string
  /** Listen for / and Ctrl K. Only one instance per page should. */
  shortcut?: boolean
}) {
  const t = useTranslations('search')
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const results = useMemo(() => searchItems(items, q), [items, q])
  const suggestions = useMemo(() => items.filter((i) => i.kind === 'discipline'), [items])
  const list = q ? results : suggestions

  useEffect(() => {
    if (!shortcut) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shortcut])

  useEffect(() => {
    if (open) {
      setActive(0)
      requestAnimationFrame(() => input.current?.focus())
    } else setQ('')
  }, [open])

  const go = (it: SearchItem) => {
    setOpen(false)
    router.push(it.href)
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={triggerClassName} aria-haspopup="dialog">
        <Icon name="search" className="h-4 w-4" />
        {label ? <span>{label}</span> : <span className="sr-only">{t('open')}</span>}
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-start justify-center bg-night/70 p-4 pt-[12vh] backdrop-blur-sm short:pt-4" onMouseDown={() => setOpen(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t('open')}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-ink shadow-2xl"
              onMouseDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(false)
                if (e.key === 'ArrowDown') (e.preventDefault(), setActive((a) => Math.min(list.length - 1, a + 1)))
                if (e.key === 'ArrowUp') (e.preventDefault(), setActive((a) => Math.max(0, a - 1)))
                if (e.key === 'Enter' && list[active]) go(list[active])
              }}
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <Icon name="search" className="h-5 w-5 text-mist" />
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => (setQ(e.target.value), setActive(0))}
                  placeholder={t('placeholder')}
                  className="h-14 min-w-0 flex-1 text-ellipsis bg-transparent text-base text-white placeholder:text-mist/70 focus:outline-none"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="search-results"
                  aria-activedescendant={list[active] ? `sr-${active}` : undefined}
                />
                <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[11px] text-mist sm:block">Esc</kbd>
              </div>
              <ul id="search-results" role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
                {!q && <li className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">{t('disciplines')}</li>}
                {list.map((it, i) => (
                  <li key={it.href} id={`sr-${i}`} role="option" aria-selected={i === active}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(it)}
                      className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start', i === active ? 'bg-white/[0.06]' : '')}
                    >
                      {it.code ? (
                        <span className="disc-text w-14 shrink-0 rounded-md py-0.5 text-center font-mono text-xs font-bold" style={{ background: `${it.color}22`, color: it.color }} dir="ltr">
                          {it.code}
                        </span>
                      ) : (
                        <span className="flex w-14 shrink-0 justify-center text-mist">
                          <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-white">{it.title}</span>
                        {it.subtitle && <span className="block truncate text-xs text-mist">{it.subtitle}</span>}
                      </span>
                    </button>
                  </li>
                ))}
                {q && !results.length && <li className="px-3 py-8 text-center text-sm text-mist">{t('empty', { q })}</li>}
              </ul>
              <p className="border-t border-line px-4 py-2 pointer-coarse:hidden text-xs text-mist">{t('hint')}</p>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
