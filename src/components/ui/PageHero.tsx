import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
  className,
  accent = '#1fa3b3',
}: {
  eyebrow?: ReactNode
  title: ReactNode
  lead?: ReactNode
  children?: ReactNode
  className?: string
  accent?: string
}) {
  return (
    <section className={cn('relative isolate overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44', className)}>
      <div className="grid-bg absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="absolute -top-48 start-1/4 -z-10 h-[32rem] w-[32rem] rounded-full opacity-25 blur-[130px]" style={{ background: accent }} />
      <div className="container-kem">
        {eyebrow && <p className="eyebrow animate-fade-up">{eyebrow}</p>}
        <h1 className="heading-xl mt-5 max-w-4xl animate-fade-up text-white [animation-delay:80ms]">{title}</h1>
        {lead && <p className="lead mt-6 max-w-2xl animate-fade-up [animation-delay:160ms]">{lead}</p>}
        {children && <div className="mt-10 animate-fade-up [animation-delay:240ms]">{children}</div>}
      </div>
    </section>
  )
}
