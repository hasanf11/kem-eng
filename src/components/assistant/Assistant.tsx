'use client'

import { useLocale, useTranslations } from 'next-intl'
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useWhatsapp } from '@/components/providers/SiteProvider'
import { Icon } from '@/components/ui/Icon'
import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/cn'
import { AnswerText } from './AnswerText'

type Message = { role: 'user' | 'assistant'; content: string }
type Problem = 'off' | 'limit' | 'rateLimited' | 'busy' | 'refused' | 'failed' | 'invalid'

const STORE = 'kem-assistant'
const MAX = 1500
/** Other components can open the assistant with window.dispatchEvent(new Event(OPEN_EVENT)). */
export const OPEN_EVENT = 'kem:assistant'

export function Assistant() {
  const t = useTranslations('assistant')
  const locale = useLocale()
  const pathname = usePathname()
  const whatsappUrl = useWhatsapp()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Keep the conversation while the visitor moves between pages in this tab.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || '[]')
      if (Array.isArray(saved)) setMessages(saved.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'))
    } catch {}
    const onOpen = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, onOpen)
    // Lets fixed page elements leave room for the button.
    document.documentElement.dataset.assistant = 'on'
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen)
      delete document.documentElement.dataset.assistant
    }
  }, [])
  useEffect(() => {
    if (!busy) sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-30)))
  }, [messages, busy])
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, problem, open])
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const ask = useCallback(
    async (text: string) => {
      const question = text.trim().slice(0, MAX)
      if (!question || busy) return
      const history: Message[] = [...messages.filter((m) => m.content), { role: 'user', content: question }]
      setMessages([...history, { role: 'assistant', content: '' }])
      setInput('')
      setProblem(null)
      setBusy(true)
      let answer = ''
      const show = (content: string) => setMessages([...history, { role: 'assistant', content }])
      try {
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ messages: history, locale, path: pathname }),
        })
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => null)
          throw Object.assign(new Error('unavailable'), { reason: (data?.reason as Problem) ?? 'failed' })
        }
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
        let buffer = ''
        let finished = false
        for (;;) {
          const { value, done } = await reader.read()
          if (done) break
          buffer += value
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''
          for (const line of lines) {
            if (!line.trim()) continue
            const e = JSON.parse(line) as { t: 'text'; v: string } | { t: 'done' } | { t: 'error'; reason: Problem }
            if (e.t === 'text') show((answer += e.v))
            else if (e.t === 'done') finished = true
            else throw Object.assign(new Error('stream'), { reason: e.reason })
          }
        }
        if (!finished) throw Object.assign(new Error('cut'), { reason: 'failed' })
      } catch (err) {
        const reason = ((err as { reason?: Problem }).reason ?? 'failed') as Problem
        setProblem(reason)
        // Keep any partial answer; drop an empty one so the question can be asked again.
        setMessages(answer ? [...history, { role: 'assistant', content: answer }] : history)
      } finally {
        setBusy(false)
      }
    },
    [busy, messages, locale, pathname],
  )

  // The 3D case studies use the whole screen; the assistant stays out of the way there.
  if (pathname.endsWith('/3d')) return null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    void ask(input)
  }

  const reset = () => {
    setMessages([])
    setProblem(null)
    sessionStorage.removeItem(STORE)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="kem-assistant"
        aria-label={open ? t('close') : t('openLabel')}
        className={cn(
          'fixed bottom-4 end-4 z-[60] flex items-center gap-2 rounded-full bg-teal px-4 py-3 text-sm font-semibold text-on-teal shadow-lg shadow-black/40 transition hover:bg-teal-bright sm:bottom-6 sm:end-6',
          open && 'max-sm:hidden',
        )}
      >
        <Icon name={open ? 'x' : 'sparkle'} className="h-5 w-5" />
        <span className={cn(open && 'sr-only')}>{t('open')}</span>
      </button>

      {open && (
        <section
          id="kem-assistant"
          role="dialog"
          aria-label={t('title')}
          className="fixed inset-x-2 top-2 bottom-2 z-[61] flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink shadow-2xl shadow-black/60 sm:inset-x-auto sm:end-6 sm:top-auto sm:bottom-24 sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[400px]"
        >
          <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-teal/20 text-teal-bright">
              <Icon name="sparkle" className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-semibold text-white">{t('title')}</h2>
              <p className="truncate text-xs text-mist">{t('subtitle')}</p>
            </div>
            {messages.length > 0 && (
              <button type="button" onClick={reset} disabled={busy} className="rounded-full px-3 py-1.5 text-xs text-mist hover:bg-white/5 hover:text-white disabled:opacity-50">
                {t('clear')}
              </button>
            )}
            <button type="button" onClick={() => setOpen(false)} aria-label={t('close')} className="rounded-full p-2 text-mist hover:bg-white/5 hover:text-white">
              <Icon name="x" className="h-5 w-5" />
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
            <Bubble role="assistant">{t('intro')}</Bubble>
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {(['one', 'two', 'three'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => void ask(t(`suggestions.${k}`))}
                    className="rounded-full border border-white/15 px-3 py-1.5 text-start text-xs text-white hover:border-teal-bright"
                  >
                    {t(`suggestions.${k}`)}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <Bubble key={i} role="user">{m.content}</Bubble>
              ) : (
                <Bubble key={i} role="assistant">
                  {m.content ? <AnswerText text={m.content} /> : <span className="animate-pulse text-mist">{t('thinking')}</span>}
                </Bubble>
              ),
            )}
            {problem && (
              <div role="alert" className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">
                <p>{t(`errors.${problem}`)}</p>
                <p className="mt-2">{t('fallback')}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#25d366] px-3 py-1.5 text-xs font-semibold text-on-color">
                    <Icon name="whatsapp" className="h-4 w-4" /> {t('whatsapp')}
                  </a>
                  <Link href="/contact" onClick={() => setOpen(false)} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-white">
                    <Icon name="mail" className="h-4 w-4" /> {t('contactForm')}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={submit} className="border-t border-white/10 p-3">
            <div className="flex items-end gap-2">
              <label htmlFor="kem-assistant-input" className="sr-only">{t('placeholder')}</label>
              <textarea
                id="kem-assistant-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    void ask(input)
                  }
                }}
                rows={1}
                maxLength={MAX}
                placeholder={t('placeholder')}
                className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-white/10 bg-night px-3 py-2.5 text-sm text-white placeholder:text-mist/70 focus:border-teal-bright focus:outline-none"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label={t('send')} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal text-on-teal hover:bg-teal-bright disabled:opacity-40">
                <Icon name="arrow" className="h-5 w-5 rtl:-scale-x-100" />
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-mist">
              {t('disclaimer')}{' '}
              <Link href="/legal/disclaimer" className="underline hover:text-white">{t('disclaimerMore')}</Link>
            </p>
          </form>
        </section>
      )}
    </>
  )
}

function Bubble({ role, children }: { role: 'user' | 'assistant'; children: React.ReactNode }) {
  return (
    <div className={cn('flex', role === 'user' ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[88%] space-y-2 rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words',
          role === 'user' ? 'whitespace-pre-wrap rounded-ee-md bg-teal text-on-teal' : 'rounded-es-md bg-white/[0.06] text-white/90',
        )}
      >
        {children}
      </div>
    </div>
  )
}
