import { useTranslations } from 'next-intl'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  const t = useTranslations('notFound')
  return (
    <section className="grid-bg relative flex min-h-[80dvh] items-center pt-24">
      <div className="container-kem">
        <p className="font-display text-[7rem] leading-none font-bold text-teal-bright/20 sm:text-[12rem]">{t('code')}</p>
        <h1 className="heading-lg mt-2">{t('title')}</h1>
        <p className="lead mt-4 max-w-xl">{t('lead')}</p>
        <ButtonLink href="/" className="mt-8">
          {t('cta')}
        </ButtonLink>
      </div>
    </section>
  )
}
