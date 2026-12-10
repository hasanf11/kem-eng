import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon'
import { Link } from '@/i18n/navigation'
import { SignOutButton } from './SignOutButton'

/** Top bar of the signed-in portal: who is signed in, for which company, and sign out. */
export async function PortalFrame({ email, company, children, back }: { email: string; company?: string; children: ReactNode; back?: boolean }) {
  const t = await getTranslations('portal')
  return (
    <div className="container-kem">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] border border-line bg-ink/70 px-5 py-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal/20 text-teal-bright">
            <Icon name="lock" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-soft">{t('title')}</p>
            <p className="text-sm text-white">
              {company ? `${company} · ` : ''}
              <span className="text-mist" dir="ltr">
                {email}
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {back && (
            <Link href="/portal" className="rounded-full px-4 py-2 text-sm text-mist hover:text-white">
              ← {t('allProjects')}
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>
      <div className="mt-10">{children}</div>
    </div>
  )
}

export function PortalCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-6 sm:p-8 ${className}`}>{children}</div>
}
