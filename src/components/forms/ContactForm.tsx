'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from '@/i18n/navigation'
import { type ContactInput, contactSchema } from '@/lib/forms/schemas'
import { legalPagesLive } from '@/lib/nav'
import { Checkbox, SelectField, TextArea, TextField } from './fields'
import { FormFooter } from './FormFooter'
import { useSubmit } from './useSubmit'

const topics = ['project', 'service', 'portal', 'careers', 'other'] as const

export function ContactForm({ defaultTopic = 'project' }: { defaultTopic?: (typeof topics)[number] }) {
  const t = useTranslations('forms')
  const { submit, state, error, resetKey } = useSubmit('contact')
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: defaultTopic, website: '' },
  })
  const onToken = useCallback((token: string) => setValue('turnstileToken', token), [setValue])

  return (
    <form noValidate onSubmit={handleSubmit((d) => submit(d))} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label={t('name')} required autoComplete="name" error={errors.name} {...register('name')} />
        <TextField label={t('email')} required type="email" autoComplete="email" error={errors.email} {...register('email')} />
        <TextField label={t('phone')} type="tel" autoComplete="tel" dir="ltr" error={errors.phone} {...register('phone')} />
        <TextField label={t('company')} autoComplete="organization" error={errors.company} {...register('company')} />
      </div>
      <SelectField
        label={t('topic')}
        required
        error={errors.topic}
        options={topics.map((v) => ({ value: v, label: t(`topics.${v}`) }))}
        {...register('topic')}
      />
      <TextArea label={t('message')} required error={errors.message} {...register('message')} />
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register('website')} />
      <Checkbox
        error={errors.consent}
        label={t.rich('consent', { link: (c) => (legalPagesLive ? <Link href="/legal/privacy" className="underline">{c}</Link> : c) })}
        {...register('consent')}
      />
      <FormFooter state={state} error={error} resetKey={resetKey} onToken={onToken} label={t('send')} />
    </form>
  )
}
