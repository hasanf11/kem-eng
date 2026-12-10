'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { disciplines } from '@/content/disciplines'
import { tr } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { locations, projectTypes } from '@/lib/calculators/rates'
import { cn } from '@/lib/cn'
import { contactMethods, projectServices, projectStages, type StartProjectFormValues, type StartProjectInput, startProjectSchema } from '@/lib/forms/schemas'
import { legalPagesLive } from '@/lib/nav'
import { ChoiceChips } from './ChoiceChips'
import { Checkbox, SelectField, TextArea, TextField } from './fields'
import { FileDrop } from './FileDrop'
import { FormFooter } from './FormFooter'
import { useSubmit } from './useSubmit'

const steps = ['project', 'services', 'contact'] as const
const stepFields: Record<(typeof steps)[number], (keyof StartProjectFormValues)[]> = {
  project: ['projectName', 'type', 'location', 'city', 'area', 'floors', 'stage'],
  services: ['disciplines', 'services', 'budget', 'startDate', 'description'],
  contact: ['name', 'company', 'role', 'email', 'phone', 'preferredContact', 'consent'],
}

export function StartProjectForm({ uploadsEnabled, initial }: { uploadsEnabled: boolean; initial?: Partial<StartProjectFormValues> }) {
  const t = useTranslations()
  const locale = useLocale()
  const [step, setStep] = useState(0)
  const [uploading, setUploading] = useState(false)
  const { submit, state, error, resetKey } = useSubmit('start-project')
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<StartProjectFormValues, unknown, StartProjectInput>({
    resolver: zodResolver(startProjectSchema),
    defaultValues: { type: 'residential', location: 'lebanon', stage: 'concept', disciplines: [], services: ['design'], preferredContact: 'whatsapp', website: '', ...initial },
  })
  const onToken = useCallback((token: string) => setValue('turnstileToken', token), [setValue])
  const onFiles = useCallback((files: StartProjectInput['files']) => setValue('files', files), [setValue])
  const tf = (k?: string) => (k ? (t.has(`forms.errors.${k}` as 'forms.errors.required') ? t(`forms.errors.${k}` as 'forms.errors.required') : t('forms.errors.invalid')) : undefined)

  const go = async (dir: 1 | -1) => {
    if (dir === 1 && !(await trigger(stepFields[steps[step]]))) return
    setStep((s) => Math.min(steps.length - 1, Math.max(0, s + dir)))
    document.getElementById('start-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const chosenDisc = watch('disciplines') ?? []
  const chosenServices = watch('services') ?? []

  return (
    <form id="start-form" noValidate onSubmit={handleSubmit((d) => submit(d))} className="grid scroll-mt-28 gap-8">
      <ol className="grid grid-cols-3 gap-2">
        {steps.map((s, i) => (
          <li key={s} className="grid gap-2">
            <span className={cn('h-1 rounded-full transition-colors', i <= step ? 'bg-teal-bright' : 'bg-white/10')} />
            <span className={cn('text-xs font-semibold', i === step ? 'text-white' : 'text-mist')}>
              {String(i + 1).padStart(2, '0')} · {t(`startProject.steps.${s}`)}
            </span>
          </li>
        ))}
      </ol>

      <div className={cn('grid gap-5', step !== 0 && 'hidden')}>
        <TextField label={t('startProject.projectName')} error={errors.projectName} {...register('projectName')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            label={t('calc.projectType')}
            required
            error={errors.type}
            options={projectTypes.map((v) => ({ value: v, label: t(`calc.types.${v}`) }))}
            {...register('type')}
          />
          <SelectField
            label={t('startProject.stage')}
            required
            error={errors.stage}
            options={projectStages.map((v) => ({ value: v, label: t(`startProject.stages.${v}`) }))}
            {...register('stage')}
          />
          <SelectField
            label={t('calc.location')}
            required
            error={errors.location}
            options={locations.map((v) => ({ value: v, label: t(`calc.locations.${v}`) }))}
            {...register('location')}
          />
          <TextField label={t('startProject.city')} error={errors.city} {...register('city')} />
          <TextField label={`${t('calc.area')} (${t('calc.areaUnit')})`} type="number" inputMode="numeric" min={0} error={errors.area} {...register('area')} />
          <TextField label={t('startProject.floors')} type="number" inputMode="numeric" min={0} error={errors.floors} {...register('floors')} />
        </div>
      </div>

      <div className={cn('grid gap-6', step !== 1 && 'hidden')}>
        <ChoiceChips
          legend={t('calc.disciplines')}
          hint={t('startProject.disciplinesHint')}
          required
          value={chosenDisc}
          onChange={(v) => setValue('disciplines', v, { shouldValidate: true })}
          options={disciplines.map((d) => ({ value: d.code, label: tr(d.name, locale), color: d.color }))}
          error={tf(errors.disciplines?.message)}
        />
        <ChoiceChips
          legend={t('startProject.services')}
          required
          value={chosenServices}
          onChange={(v) => setValue('services', v as StartProjectInput['services'], { shouldValidate: true })}
          options={projectServices.map((s) => ({ value: s, label: t(`startProject.serviceOptions.${s}`) }))}
          error={tf(errors.services?.message)}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label={t('startProject.budget')} error={errors.budget} {...register('budget')} />
          <TextField label={t('startProject.startDate')} type="month" error={errors.startDate} {...register('startDate')} />
        </div>
        <TextArea label={t('startProject.description')} hint={t('startProject.descriptionHint')} required error={errors.description} {...register('description')} />
        {uploadsEnabled && <FileDrop kind="brief" label={t('startProject.files')} onChange={onFiles} onBusyChange={setUploading} />}
      </div>

      <div className={cn('grid gap-5', step !== 2 && 'hidden')}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label={t('forms.name')} required autoComplete="name" error={errors.name} {...register('name')} />
          <TextField label={t('forms.company')} autoComplete="organization" error={errors.company} {...register('company')} />
          <TextField label={t('startProject.role')} error={errors.role} {...register('role')} />
          <TextField label={t('forms.email')} required type="email" autoComplete="email" error={errors.email} {...register('email')} />
          <TextField label={t('forms.phone')} type="tel" autoComplete="tel" dir="ltr" error={errors.phone} {...register('phone')} />
          <SelectField
            label={t('startProject.preferredContact')}
            required
            options={contactMethods.map((v) => ({ value: v, label: t(`startProject.contactMethods.${v}`) }))}
            {...register('preferredContact')}
          />
        </div>
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register('website')} />
        <Checkbox
          error={errors.consent}
          label={t.rich('forms.consent', { link: (c) => (legalPagesLive ? <Link href="/legal/privacy" className="underline">{c}</Link> : c) })}
          {...register('consent')}
        />
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 border-t border-line pt-6">
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={() => go(-1)}>
            {t('startProject.back')}
          </Button>
        ) : (
          <span />
        )}
        {step < steps.length - 1 ? (
          <Button type="button" onClick={() => go(1)}>
            {t('startProject.next')}
          </Button>
        ) : (
          <div className="ms-auto">
            <FormFooter state={uploading ? 'sending' : state} error={error} resetKey={resetKey} onToken={onToken} label={t('startProject.submit')} />
          </div>
        )}
      </div>
    </form>
  )
}
