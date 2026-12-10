import type { ComponentProps, ReactNode } from 'react'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'ghost' | 'outline'

const styles: Record<Variant, string> = {
  primary:
    'bg-teal text-on-teal shadow-[0_0_40px_-10px_#1fa3b3] hover:bg-teal-bright disabled:opacity-50 disabled:hover:bg-teal',
  ghost: 'text-white hover:bg-white/5',
  outline: 'border border-white/15 text-white hover:border-teal-bright hover:text-teal-soft',
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 active:scale-[0.98]'

export function buttonClass(variant: Variant = 'primary', className?: string) {
  return cn(base, styles[variant], className)
}

export function ButtonLink({
  variant = 'primary',
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; children: ReactNode }) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
    </Link>
  )
}

export function Button({ variant = 'primary', className, ...props }: ComponentProps<'button'> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...props} />
}
