'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useState } from 'react'
import { type FieldValues, type Resolver, useForm } from 'react-hook-form'
import { disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { locations, projectTypes } from '@/lib/calculators/rates'
import { contactMethods, formSchemas } from '@/lib/forms/schemas'
import { type ServiceField, serviceDefaults, type ServiceFormKey, serviceForms } from '@/lib/forms/serviceForms'
import { legalPagesLive } from '@/lib/nav'
import { useSite } from '@/components/providers/SiteProvider'
import { ChoiceChips } from './ChoiceChips'
import { Checkbox, SelectField, TextArea, TextField } from './fields'
import { FileDrop } from './FileDrop'
import { FormFooter } from './FormFooter'
import { useSubmit } from './useSubmit'

type Err = { message?: string } | undefined

/** Request form for one of KEM's client services, built from its definition in serviceForms. */
export function ServiceRequestForm({ service, uploadsEnabled }: { service: ServiceFormKey; uploadsEnabled: boolean }) {
  const t = useTranslations()
  const site = useSite()
  const locale = useLocale()
  const def = serviceForms[service]
  const [uploading, setUploading] = useState(false)
  const [filesError, setFilesError] = useState<string | undefined>()
  const { submit, state, error, resetKey } = useSubmit(service)
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<FieldValues>({
    resolver: zodResolver(formSchemas[service]) as unknown as Resolver<FieldValues>,
    defaultValues: { ...serviceDefaults(service), preferredContact: 'email', ndaFirst: false, website: '' },
  })
  const onToken = useCallback((token: string) => setValue('turnstileToken', token), [setValue])
  const onFiles = useCallback(
    (files: unknown[]) => {
      setValue('files', files)
      if (files.length) setFilesError(undefined)
    },
    [setValue],
  )
  const ndaFirst = watch('ndaFirst') as boolean
  const err = (name: string) => errors[name] as Err
  const tf = (k?: string) => (k ? (t.has(`forms.errors.${k}` as 'forms.errors.required') ? t(`forms.errors.${k}` as 'forms.errors.required') : t('forms.errors.invalid')) : undefined)
  const label = (name: string) => t(`serviceForms.fields.${name}.label` as 'serviceForms.fields.projectName.label')
  const hint = (name: string) => (t.has(`serviceForms.fields.${name}.hint` as 'serviceForms.fields.projectName.label') ? t(`serviceForms.fields.${name}.hint` as 'serviceForms.fields.projectName.label') : undefined)
  const option = (name: string, v: string) => t(`serviceForms.fields.${name}.options.${v}` as 'serviceForms.fields.projectName.label')

  const renderField = (f: ServiceField) => {
    const required =
      f.kind === 'chips' || f.kind === 'disciplines' ? (f.min ?? 0) > 0 : f.kind === 'projectType' || f.kind === 'location' || f.kind === 'select' ? true : Boolean(f.required)
    switch (f.kind) {
      case 'text':
        return <TextField key={f.name} label={label(f.name)} hint={hint(f.name)} required={required} error={err(f.name)} {...register(f.name)} />
      case 'number':
        return <TextField key={f.name} label={label(f.name)} hint={hint(f.name)} required={required} type="number" inputMode="numeric" min={1} error={err(f.name)} {...register(f.name)} />
      case 'date':
        return <TextField key={f.name} label={label(f.name)} hint={hint(f.name)} required={required} type="date" dir="ltr" error={err(f.name)} {...register(f.name)} />
      case 'textarea':
        return (
          <TextArea key={f.name} wrapperClassName="sm:col-span-2" label={label(f.name)} hint={hint(f.name)} required={required} error={err(f.name)} {...register(f.name)} />
        )
      case 'select':
        return (
          <SelectField key={f.name} label={label(f.name)} hint={hint(f.name)} required error={err(f.name)} options={f.options.map((v) => ({ value: v, label: option(f.name, v) }))} {...register(f.name)} />
        )
      case 'projectType':
        return <SelectField key={f.name} label={t('calc.projectType')} required error={err(f.name)} options={projectTypes.map((v) => ({ value: v, label: t(`calc.types.${v}`) }))} {...register(f.name)} />
      case 'location':
        return <SelectField key={f.name} label={t('calc.location')} required error={err(f.name)} options={locations.map((v) => ({ value: v, label: t(`calc.locations.${v}`) }))} {...register(f.name)} />
      case 'chips':
        return (
          <div key={f.name} className="sm:col-span-2">
            <ChoiceChips
              legend={label(f.name)}
              hint={hint(f.name)}
              required={required}
              value={(watch(f.name) as string[]) ?? []}
              onChange={(v) => setValue(f.name, v, { shouldValidate: true })}
              options={f.options.map((v) => ({ value: v, label: option(f.name, v) }))}
              error={tf(err(f.name)?.message)}
            />
          </div>
        )
      case 'disciplines':
        return (
          <div key={f.name} className="sm:col-span-2">
            <ChoiceChips
              legend={label(f.name)}
              hint={hint(f.name)}
              required={required}
              value={(watch(f.name) as string[]) ?? []}
              onChange={(v) => setValue(f.name, v, { shouldValidate: true })}
              options={disciplines.map((d) => ({ value: d.code, label: tr(d.name, locale), color: d.color }))}
              error={tf(err(f.name)?.message)}
            />
          </div>
        )
    }
  }

  const legal = (href: string) => (c: React.ReactNode) =>
    legalPagesLive ? (
      <Link href={href} className="underline" target="_blank">
        {c}
      </Link>
    ) : (
      c
    )

  return (
    <form
      noValidate
      onSubmit={handleSubmit((d) => {
        if (uploadsEnabled && !d.ndaFirst && !(getValues('files') as unknown[] | undefined)?.length) {
          setFilesError('files')
          document.getElementById('service-files')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          return
        }
        return submit(d)
      })}
      className="grid gap-10"
    >
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 font-display text-lg font-semibold text-white">{t('serviceForms.sections.project')}</legend>
        {def.fields.map(renderField)}
      </fieldset>

      <fieldset id="service-files" className="grid scroll-mt-32 gap-4">
        <legend className="mb-4 font-display text-lg font-semibold text-white">{t('serviceForms.sections.files')}</legend>
        <Checkbox label={t('serviceForms.ndaFirst')} {...register('ndaFirst')} />
        {ndaFirst ? (
          <p className="rounded-xl border border-teal-bright/30 bg-teal/10 p-4 text-sm text-teal-soft">{t('serviceForms.ndaFirstNote')}</p>
        ) : uploadsEnabled ? (
          <FileDrop kind={def.upload} label={t('serviceForms.files')} required onChange={onFiles} onBusyChange={setUploading} error={filesError} />
        ) : (
          <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">{t('serviceForms.uploadsOff', { email: site.email })}</p>
        )}
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 font-display text-lg font-semibold text-white">{t('serviceForms.sections.contact')}</legend>
        <TextField label={t('forms.name')} required autoComplete="name" error={err('name')} {...register('name')} />
        <TextField label={t('forms.company')} autoComplete="organization" error={err('company')} {...register('company')} />
        <TextField label={t('startProject.role')} autoComplete="organization-title" error={err('role')} {...register('role')} />
        <TextField label={t('forms.email')} required type="email" autoComplete="email" error={err('email')} {...register('email')} />
        <TextField label={t('forms.phone')} type="tel" autoComplete="tel" dir="ltr" error={err('phone')} {...register('phone')} />
        <SelectField
          label={t('startProject.preferredContact')}
          required
          options={contactMethods.map((v) => ({ value: v, label: t(`startProject.contactMethods.${v}`) }))}
          {...register('preferredContact')}
        />
      </fieldset>

      <div className="grid gap-4">
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register('website')} />
        <Checkbox error={err('ndaAccepted')} label={t.rich('serviceForms.ndaAccept', { link: legal('/legal/upload-terms') })} {...register('ndaAccepted')} />
        <Checkbox error={err('consent')} label={t.rich('forms.consent', { link: legal('/legal/privacy') })} {...register('consent')} />
      </div>
      <FormFooter state={uploading ? 'sending' : state} error={error} resetKey={resetKey} onToken={onToken} label={t('serviceForms.submit')} />
    </form>
  )
}
