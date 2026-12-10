import { z } from './zod'
import { disciplines } from '@/content/disciplines'
import { locations, projectTypes } from '@/lib/calculators/rates'
import type { UploadKind } from '@/lib/uploads/config'

/**
 * Request forms for KEM's client services (C3 to C6).
 * One definition drives the form on the page, its validation on the server
 * and the summary KEM sees in the admin and by email.
 * Labels live in messages under `serviceForms.<service>.fields.<field>`.
 */
export const serviceFormKeys = ['check-design', 'tender', 'report', 'submittals'] as const
export type ServiceFormKey = (typeof serviceFormKeys)[number]

export type ServiceField =
  | { name: string; kind: 'text'; required?: boolean; max?: number }
  | { name: string; kind: 'date'; required?: boolean }
  | { name: string; kind: 'number'; required?: boolean }
  | { name: string; kind: 'textarea'; required?: boolean; max?: number }
  | { name: string; kind: 'select'; options: readonly string[]; required?: boolean }
  | { name: string; kind: 'chips'; options: readonly string[]; min?: number }
  | { name: string; kind: 'disciplines'; min?: number }
  | { name: string; kind: 'projectType' }
  | { name: string; kind: 'location' }

export type ServiceFormDef = {
  /** Code in KEM's service list. */
  code: string
  upload: UploadKind
  fields: ServiceField[]
  /** Field used with the client's name to title the request. */
  summaryField: string
}

export const designStages = ['concept', 'schematic', 'detailed', 'tender', 'construction', 'asBuilt'] as const

export const serviceForms: Record<ServiceFormKey, ServiceFormDef> = {
  'check-design': {
    code: 'C3',
    upload: 'design',
    summaryField: 'projectName',
    fields: [
      { name: 'projectName', kind: 'text', required: true, max: 160 },
      { name: 'type', kind: 'projectType' },
      { name: 'location', kind: 'location' },
      { name: 'stage', kind: 'select', options: designStages, required: true },
      { name: 'disciplines', kind: 'disciplines', min: 1 },
      { name: 'focus', kind: 'chips', options: ['compliance', 'sizing', 'coordination', 'value', 'constructability', 'energy'], min: 1 },
      { name: 'deadline', kind: 'date' },
      { name: 'message', kind: 'textarea', max: 4000 },
    ],
  },
  tender: {
    code: 'C4',
    upload: 'tender',
    summaryField: 'projectName',
    fields: [
      { name: 'projectName', kind: 'text', required: true, max: 160 },
      { name: 'type', kind: 'projectType' },
      { name: 'location', kind: 'location' },
      { name: 'packages', kind: 'disciplines', min: 1 },
      { name: 'bidders', kind: 'select', options: ['2', '3', '4-5', '6+'], required: true },
      { name: 'scope', kind: 'chips', options: ['technical', 'commercial', 'clarifications', 'recommendation', 'negotiation'], min: 1 },
      { name: 'deadline', kind: 'date' },
      { name: 'message', kind: 'textarea', max: 4000 },
    ],
  },
  report: {
    code: 'C5',
    upload: 'report',
    summaryField: 'purpose',
    fields: [
      { name: 'projectName', kind: 'text', required: true, max: 160 },
      { name: 'purpose', kind: 'select', options: ['secondOpinion', 'financing', 'purchase', 'dispute', 'insurance', 'handover', 'other'], required: true },
      { name: 'type', kind: 'projectType' },
      { name: 'location', kind: 'location' },
      { name: 'stage', kind: 'select', options: designStages, required: true },
      { name: 'disciplines', kind: 'disciplines', min: 1 },
      { name: 'coverage', kind: 'chips', options: ['compliance', 'sizing', 'pricing', 'quality', 'risks', 'siteVisit'], min: 1 },
      { name: 'deadline', kind: 'date' },
      { name: 'message', kind: 'textarea', max: 4000 },
    ],
  },
  submittals: {
    code: 'C6',
    upload: 'submittals',
    summaryField: 'projectName',
    fields: [
      { name: 'projectName', kind: 'text', required: true, max: 160 },
      { name: 'consultant', kind: 'text', max: 160 },
      { name: 'location', kind: 'location' },
      { name: 'items', kind: 'chips', options: ['materials', 'shopDrawings', 'calculations', 'methodStatements', 'samples', 'asBuilt', 'omManuals'], min: 1 },
      { name: 'disciplines', kind: 'disciplines', min: 1 },
      { name: 'currentCode', kind: 'select', options: ['none', 'B', 'C', 'D'], required: true },
      { name: 'count', kind: 'number' },
      { name: 'deadline', kind: 'date' },
      { name: 'message', kind: 'textarea', max: 4000 },
    ],
  },
}

const disciplineCodes = disciplines.map((d) => d.code) as [string, ...string[]]
const requiredText = (max: number) => z.string().trim().min(1, 'required').max(max, 'tooLong')
const optionalText = (max: number) => z.string().trim().max(max, 'tooLong').optional().or(z.literal(''))

function fieldSchema(f: ServiceField): z.ZodType {
  switch (f.kind) {
    case 'text':
    case 'textarea':
      return f.required ? requiredText(f.max ?? 200) : optionalText(f.max ?? 200)
    case 'date':
      return f.required ? z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'invalid') : z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'invalid').optional().or(z.literal(''))
    case 'number':
      return z.preprocess(
        (v) => (v === '' || v === null || v === undefined || Number.isNaN(v) ? undefined : Number(v)),
        f.required ? z.number({ error: 'number' }).int('number').positive('number').max(100000, 'tooLong') : z.number({ error: 'number' }).int('number').positive('number').max(100000, 'tooLong').optional(),
      )
    case 'select':
      return z.enum(f.options as [string, ...string[]], { error: 'required' })
    case 'chips':
      return z.array(z.enum(f.options as [string, ...string[]])).min(f.min ?? 0, 'required')
    case 'disciplines':
      return z.array(z.enum(disciplineCodes)).min(f.min ?? 0, 'required')
    case 'projectType':
      return z.enum(projectTypes)
    case 'location':
      return z.enum(locations)
  }
}

/** Validation for one service form: its own fields plus contact details and the confidentiality terms. */
export function serviceSchema(key: ServiceFormKey, common: Record<string, z.ZodType>) {
  const own: Record<string, z.ZodType> = {}
  for (const f of serviceForms[key].fields) own[f.name] = fieldSchema(f)
  return z.object({
    ...own,
    ...common,
    /** The client wants KEM to sign an NDA before any file is shared. */
    ndaFirst: z.boolean().optional(),
    ndaAccepted: z.literal(true, { error: 'consent' }),
  })
}

export function serviceDefaults(key: ServiceFormKey): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const f of serviceForms[key].fields) {
    if (f.kind === 'chips' || f.kind === 'disciplines') out[f.name] = []
    else if (f.kind === 'projectType') out[f.name] = 'residential'
    else if (f.kind === 'location') out[f.name] = 'lebanon'
    else if (f.kind === 'select') out[f.name] = f.options[0]
  }
  return out
}
