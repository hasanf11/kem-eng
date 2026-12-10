'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useId, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { checkFile, type UploadedFile, type UploadKind, uploadRules } from '@/lib/uploads/config'

type Item = { id: string; name: string; size: number; progress: number; status: 'uploading' | 'done' | 'error'; path?: string; error?: string }

function putWithProgress(url: string, file: File, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    xhr.setRequestHeader('x-upsert', 'false')
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(String(xhr.status))))
    xhr.onerror = () => reject(new Error('network'))
    const body = new FormData()
    body.append('cacheControl', '3600')
    body.append('', file)
    xhr.send(body)
  })
}

const formatSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

/**
 * Uploads files directly to private storage as soon as they are chosen.
 * The form only receives the stored paths.
 */
export function FileDrop({
  kind,
  label,
  required,
  onChange,
  onBusyChange,
  error,
}: {
  kind: UploadKind
  label: string
  required?: boolean
  onChange: (files: UploadedFile[]) => void
  onBusyChange?: (busy: boolean) => void
  error?: string
}) {
  const t = useTranslations('uploads')
  const tf = useTranslations('forms')
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<Item[]>([])
  const [drag, setDrag] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const rule = uploadRules[kind]

  const publish = useCallback(
    (next: Item[]) => {
      onChange(next.filter((i) => i.status === 'done' && i.path).map((i) => ({ name: i.name, size: i.size, path: i.path! })))
      onBusyChange?.(next.some((i) => i.status === 'uploading'))
    },
    [onChange, onBusyChange],
  )

  const update = useCallback(
    (fn: (prev: Item[]) => Item[]) =>
      setItems((prev) => {
        const next = fn(prev)
        queueMicrotask(() => publish(next))
        return next
      }),
    [publish],
  )

  const addFiles = async (list: FileList | null) => {
    if (!list?.length) return
    setNotice(null)
    const files = Array.from(list).slice(0, Math.max(0, rule.maxFiles - items.length))
    if (list.length > files.length) setNotice(t('tooMany', { max: rule.maxFiles }))
    const accepted: File[] = []
    for (const f of files) {
      const problem = checkFile(kind, f)
      if (problem) setNotice(t(problem, { name: f.name, max: rule.maxFileMb, types: rule.extensions.join(', ').toUpperCase() }))
      else accepted.push(f)
    }
    if (!accepted.length) return
    const batch = accepted.map((f) => ({ id: crypto.randomUUID(), name: f.name, size: f.size, progress: 0, status: 'uploading' as const }))
    update((prev) => [...prev, ...batch])

    try {
      const res = await fetch('/api/uploads/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, files: accepted.map((f) => ({ name: f.name, size: f.size })) }),
      })
      const json = (await res.json()) as { ok: boolean; error?: string; files?: { path: string; url: string }[] }
      if (!json.ok || !json.files) throw new Error(json.error || 'server')
      await Promise.all(
        accepted.map(async (f, i) => {
          const target = json.files![i]
          const itemId = batch[i].id
          try {
            await putWithProgress(target.url, f, (p) => update((prev) => prev.map((it) => (it.id === itemId ? { ...it, progress: p } : it))))
            update((prev) => prev.map((it) => (it.id === itemId ? { ...it, progress: 1, status: 'done', path: target.path } : it)))
          } catch {
            update((prev) => prev.map((it) => (it.id === itemId ? { ...it, status: 'error', error: 'failed' } : it)))
          }
        }),
      )
    } catch (e) {
      const code = e instanceof Error ? e.message : 'server'
      update((prev) => prev.map((it) => (batch.some((b) => b.id === it.id) ? { ...it, status: 'error', error: code } : it)))
      setNotice(code === 'uploadsUnavailable' ? t('unavailable') : t('failed'))
    }
  }

  const remove = (itemId: string) => update((prev) => prev.filter((i) => i.id !== itemId))

  return (
    <div className="grid gap-2">
      <span id={`${id}-label`} className="text-sm font-medium text-paper">
        {label}
        {required ? <span className="text-teal-bright"> *</span> : <span className="text-xs text-mist"> ({tf('optional')})</span>}
      </span>
      <div
        role="button"
        tabIndex={0}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-hint`}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          void addFiles(e.dataTransfer.files)
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-6 py-8 text-center transition',
          drag ? 'border-teal-bright bg-teal/10' : 'border-white/15 hover:border-teal-bright/60',
          error && 'border-red-400/60',
        )}
      >
        <Icon name="upload" className="h-6 w-6 text-teal-bright" />
        <span className="text-sm font-semibold text-white">{t('drop')}</span>
        <span id={`${id}-hint`} className="text-xs text-mist">
          {t('hint', { types: rule.extensions.join(', ').toUpperCase(), max: rule.maxFileMb, count: rule.maxFiles })}
        </span>
        <input
          ref={input}
          type="file"
          multiple={rule.maxFiles > 1}
          accept={rule.extensions.map((e) => `.${e}`).join(',')}
          className="hidden"
          onChange={(e) => {
            void addFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
      {notice && <p className="text-xs text-amber-200">{notice}</p>}
      {error && !notice && (
        <p role="alert" className="text-xs text-red-300">
          {tf.has(`errors.${error}` as 'errors.required') ? tf(`errors.${error}` as 'errors.required') : tf('errors.invalid')}
        </p>
      )}
      {items.length > 0 && (
        <ul className="grid gap-2">
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 rounded-xl border border-line bg-night/60 px-3 py-2 text-sm">
              <Icon name="file" className="h-4 w-4 shrink-0 text-mist" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-white" dir="ltr">
                  {it.name}
                </span>
                <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10">
                  <span
                    className={cn('block h-full transition-all', it.status === 'error' ? 'bg-red-400' : 'bg-teal-bright')}
                    style={{ width: `${Math.round(it.progress * 100)}%` }}
                  />
                </span>
              </span>
              <span className="shrink-0 text-xs text-mist">
                {it.status === 'uploading' ? `${Math.round(it.progress * 100)}%` : it.status === 'error' ? t('error') : formatSize(it.size)}
              </span>
              <button type="button" onClick={() => remove(it.id)} className="shrink-0 rounded-full p-1 text-mist hover:text-white" aria-label={t('remove', { name: it.name })}>
                <Icon name="x" className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
