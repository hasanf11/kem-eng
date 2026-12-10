'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { usePathname, useRouter } from '@/i18n/navigation'
import { localeNames, publishedLocales, type Locale } from '@/i18n/routing'
import { cn } from '@/lib/cn'

export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations('common')
  const locale = useLocale() as Locale
  const pathname = usePathname()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const options = publishedLocales.includes(locale) ? publishedLocales : [...publishedLocales, locale]

  return (
    <div role="group" aria-label={t('language')} className={cn('flex items-center gap-1 rounded-full border border-white/10 p-1', className)}>
      {options.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          disabled={pending}
          aria-pressed={code === locale}
          onClick={() => startTransition(() => router.replace(pathname, { locale: code }))}
          className={cn(
            'rounded-full px-2.5 py-1 text-xs font-semibold transition-colors',
            code === locale ? 'bg-teal text-on-teal' : 'text-mist hover:text-white',
          )}
        >
          {code === 'ar' ? 'ع' : code.toUpperCase()}
          <span className="sr-only"> {localeNames[code]}</span>
        </button>
      ))}
    </div>
  )
}
