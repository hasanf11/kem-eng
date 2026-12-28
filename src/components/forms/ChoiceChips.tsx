'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Multi-select chips bound to an array value. */
export function ChoiceChips<T extends string>({
  legend,
  hint,
  options,
  value,
  onChange,
  error,
  required,
}: {
  legend: ReactNode
  hint?: ReactNode
  options: { value: T; label: ReactNode; color?: string }[]
  value: T[]
  onChange: (next: T[]) => void
  error?: ReactNode
  required?: boolean
}) {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 text-sm font-medium text-paper">
        {legend}
        {required && <span className="text-teal-bright"> *</span>}
      </legend>
      {hint && <p className="-mt-1 text-xs text-mist">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value)
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])}
              className={cn(
                'flex items-center gap-2 rounded-full border px-3.5 py-2 text-start text-sm transition pointer-coarse:py-2.5',
                on ? 'border-teal-bright bg-teal/20 text-white' : 'border-line text-mist hover:border-white/30 hover:text-white',
              )}
            >
              {o.color && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: o.color }} />}
              {o.label}
            </button>
          )
        })}
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}
    </fieldset>
  )
}
