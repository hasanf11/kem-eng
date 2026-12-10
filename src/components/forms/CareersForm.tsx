'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { type CareersInput, careersSchema, experienceBands } from '@/lib/forms/schemas'
import { legalPagesLive } from '@/lib/nav'
import { useSite } from '@/components/providers/SiteProvider'
import { Checkbox, SelectField, TextArea, TextField } from './fields'
import { FileDrop } from './FileDrop'
import { FormFooter } from './FormFooter'
import { useSubmit } from './useSubmit'

export function CareersForm({ positions, uploadsEnabled }: { positions: { value: string; label: string }[]; uploadsEnabled: boolean }) {
  const t = useTranslations()
  const site = useSite()
  const locale = useLocale()
  const [uploading, setUploading] = useState(false)
  const [cvError, setCvError] = useState<string | undefined>()
  const { submit, state, error, resetKey } = useSubmit('careers')
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<CareersInput>({
    resolver: zodResolver(careersSchema),
    defaultValues: { position: positions[0]?.value ?? '', discipline: 'HV', experience: '3-5', website: '' },
  })
  const onToken = useCallback((token: string) => setValue('turnstileToken', token), [setValue])
  const onFiles = useCallback(
    (files: CareersInput['files']) => {
      setValue('files', files)
      if (files?.length) setCvError(undefined)
    },
    [setValue],
  )

  return (
    <form
      id="apply"
      noValidate
      onSubmit={handleSubmit((d) => {
        if (uploadsEnabled && !getValues('files')?.length) {
          setCvError('files')
          return
        }
        return submit(d)
      })}
      className="grid scroll-mt-28 gap-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label={t('forms.name')} required autoComplete="name" error={errors.name} {...register('name')} />
        <TextField label={t('forms.email')} required type="email" autoComplete="email" error={errors.email} {...register('email')} />
        <TextField label={t('forms.phone')} type="tel" autoComplete="tel" dir="ltr" error={errors.phone} {...register('phone')} />
        <SelectField label={t('careers.position')} required error={errors.position} options={positions} {...register('position')} />
        <SelectField
          label={t('careers.discipline')}
          required
          error={errors.discipline}
          options={[...disciplines.map((d) => ({ value: d.code, label: `${d.code} · ${tr(d.name, locale)}` })), { value: 'other', label: t('careers.otherDiscipline') }]}
          {...register('discipline')}
        />
        <SelectField
          label={t('careers.experience')}
          required
          error={errors.experience}
          options={experienceBands.map((v) => ({ value: v, label: t(`careers.experienceOptions.${v}`) }))}
          {...register('experience')}
        />
      </div>
      <TextField label={t('careers.linkedin')} type="url" dir="ltr" placeholder="https://www.linkedin.com/in/…" error={errors.linkedin} {...register('linkedin')} />
      {uploadsEnabled ? (
        <FileDrop kind="cv" label={t('careers.cv')} required onChange={onFiles} onBusyChange={setUploading} error={cvError} />
      ) : (
        <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">{t('careers.cvMissingUploads', { email: site.email })}</p>
      )}
      <TextArea label={t('careers.coverLetter')} error={errors.message} {...register('message')} />
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register('website')} />
      <Checkbox
        error={errors.consent}
        label={t.rich('forms.consent', { link: (c) => (legalPagesLive ? <Link href="/legal/privacy" className="underline">{c}</Link> : c) })}
        {...register('consent')}
      />
      <FormFooter state={uploading ? 'sending' : state} error={error} resetKey={resetKey} onToken={onToken} label={t('careers.submit')} />
    </form>
  )
}
