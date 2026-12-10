'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { useWhatsapp } from '@/components/providers/SiteProvider'
import type { SubmitState } from './useSubmit'
import { Turnstile } from './Turnstile'

/** Spam check, submit button and error message shared by every form. */
export function FormFooter({
  state,
  error,
  resetKey,
  onToken,
  label,
}: {
  state: SubmitState
  error: string | null
  resetKey: number
  onToken: (token: string) => void
  label: string
}) {
  const t = useTranslations('forms')
  const whatsappUrl = useWhatsapp()
  return (
    <div className="grid gap-4">
      <Turnstile onToken={onToken} resetKey={resetKey} />
      {state === 'error' && (
        <div role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {t.has(`submitErrors.${error}` as 'submitErrors.server') ? t(`submitErrors.${error}` as 'submitErrors.server') : t('submitErrors.server')}{' '}
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            {t('whatsappFallback')}
          </a>
        </div>
      )}
      <div>
        <Button type="submit" disabled={state === 'sending'} className="w-full sm:w-auto">
          {state === 'sending' ? t('sending') : label}
          {state !== 'sending' && <Icon name="arrow" className="h-4 w-4 rtl:rotate-180" />}
        </Button>
      </div>
    </div>
  )
}
