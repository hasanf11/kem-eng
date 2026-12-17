'use client'

import { useTranslations } from 'next-intl'
import { type ComponentProps, forwardRef, type ReactNode, useId } from 'react'
type FieldError = { message?: string }
import { cn } from '@/lib/cn'

const control =
  'w-full rounded-xl border border-line bg-night/80 px-4 py-3 text-sm text-white placeholder:text-mist/60 transition focus:border-teal-bright focus:outline-none aria-[invalid=true]:border-red-400/70'

export function FieldShell({
  label,
  hint,
  error,
  required,
  children,
  id,
  className,
}: {
  label: ReactNode
  hint?: ReactNode
  error?: FieldError
  required?: boolean
  children: ReactNode
  id: string
  className?: string
}) {
  const t = useTranslations('forms')
  return (
    <div className={cn('grid gap-2', className)}>
      <label htmlFor={id} className="text-sm font-medium text-paper">
        {label}
        {required ? <span className="text-teal-bright"> *</span> : <span className="text-xs text-mist"> ({t('optional')})</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-mist">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-300">
          {t.has(`errors.${error.message}` as 'errors.required') ? t(`errors.${error.message}` as 'errors.required') : t('errors.invalid')}
        </p>
      )}
    </div>
  )
}

type Common = { label: ReactNode; hint?: ReactNode; error?: FieldError; required?: boolean; wrapperClassName?: string }

export const TextField = forwardRef<HTMLInputElement, Common & ComponentProps<'input'>>(function TextField(
  { label, hint, error, required, wrapperClassName, className, ...props },
  ref,
) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      <input ref={ref} id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={cn(control, className)} {...props} />
    </FieldShell>
  )
})

export const TextArea = forwardRef<HTMLTextAreaElement, Common & ComponentProps<'textarea'>>(function TextArea(
  { label, hint, error, required, wrapperClassName, className, ...props },
  ref,
) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      <textarea ref={ref} id={id} rows={5} aria-invalid={!!error} className={cn(control, 'resize-y', className)} {...props} />
    </FieldShell>
  )
})

export const SelectField = forwardRef<HTMLSelectElement, Common & ComponentProps<'select'> & { options: { value: string; label: string }[] }>(
  function SelectField({ label, hint, error, required, wrapperClassName, className, options, ...props }, ref) {
    const id = useId()
    return (
      <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
        <select ref={ref} id={id} aria-invalid={!!error} className={cn(control, className)} {...props}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </FieldShell>
    )
  },
)

export const Checkbox = forwardRef<HTMLInputElement, { label: ReactNode; error?: FieldError } & ComponentProps<'input'>>(function Checkbox(
  { label, error, className, ...props },
  ref,
) {
  const t = useTranslations('forms')
  const id = useId()
  return (
    <div className={cn('grid gap-1', className)}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-paper/90">
        <input ref={ref} id={id} type="checkbox" aria-invalid={!!error} className="mt-0.5 h-5 w-5 shrink-0 accent-teal-bright sm:h-4 sm:w-4" {...props} />
        <span>{label}</span>
      </label>
      {error && (
        <p role="alert" className="ps-8 text-xs text-red-300 sm:ps-7">
          {t.has(`errors.${error.message}` as 'errors.required') ? t(`errors.${error.message}` as 'errors.required') : t('errors.invalid')}
        </p>
      )}
    </div>
  )
})
