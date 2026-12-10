'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { portalBrowserClient } from '@/lib/portal/browser'

export function SignOutButton() {
  const t = useTranslations('portal')
  const router = useRouter()
  return (
    <button
      type="button"
      onClick={async () => {
        await portalBrowserClient()?.auth.signOut()
        router.replace('/portal/login')
        router.refresh()
      }}
      className="rounded-full border border-line px-4 py-2 text-sm text-mist transition hover:border-white/30 hover:text-white"
    >
      {t('signOut')}
    </button>
  )
}
