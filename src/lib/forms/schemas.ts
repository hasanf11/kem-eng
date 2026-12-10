import { z } from './zod'
import { disciplines } from '@/content/disciplines'
import { locations, projectTypes } from '@/lib/calculators/rates'
import { uploadPathPattern } from '@/lib/uploads/config'
import { type ServiceFormKey, serviceFormKeys, serviceSchema } from './serviceForms'

/** Error messages are translation keys under `forms.errors`. */
const text = (max = 200) => z.string().trim().min(1, 'required').max(max, 'tooLong')
const optionalText = (max = 200) => z.string().trim().max(max, 'tooLong').optional().or(z.literal(''))

export const email = z.string().trim().min(1, 'required').email('email').max(200, 'tooLong')
export const phone = z
  .string()
  .trim()
  .max(40, 'tooLong')
  .regex(/^[+0-9 ()-]*$/, 'phone')
  .optional()
  .or(z.literal(''))

/** Fields every public form carries. */
export const baseFields = {
  turnstileToken: z.string().optional(),
  /** Honeypot: real visitors never fill this. */
  website: z.string().max(0).optional().or(z.literal('')),
  locale: z.string().max(5).optional(),
}

export const contactSchema = z.object({
  name: text(120),
  email,
  phone,
  company: optionalText(160),
  topic: z.enum(['project', 'service', 'portal', 'careers', 'other']),
  message: text(4000),
  consent: z.literal(true, { error: 'consent' }),
  ...baseFields,
})
export type ContactInput = z.infer<typeof contactSchema>

export const filesField = z
  .array(z.object({ name: z.string().max(200), path: z.string().regex(uploadPathPattern), size: z.number().int().positive() }))
  .max(20)

const disciplineCodes = disciplines.map((d) => d.code) as [string, ...string[]]

export const projectStages = ['idea', 'concept', 'design', 'tender', 'construction', 'operation'] as const
export const projectServices = ['design', 'bim', 'boq', 'supervision', 'commissioning', 'review', 'tender', 'submittals'] as const
export const contactMethods = ['whatsapp', 'email', 'phone'] as const

const optionalNumber = z.preprocess(
  (v) => (v === '' || v === null || v === undefined || Number.isNaN(v) ? undefined : Number(v)),
  z.number({ error: 'number' }).nonnegative('number').max(10_000_000, 'tooLong').optional(),
)

export const startProjectSchema = z.object({
  projectName: optionalText(160),
  type: z.enum(projectTypes),
  location: z.enum(locations),
  city: optionalText(120),
  area: optionalNumber,
  floors: optionalNumber,
  stage: z.enum(projectStages),
  disciplines: z.array(z.enum(disciplineCodes)).min(1, 'required'),
  services: z.array(z.enum(projectServices)).min(1, 'required'),
  budget: optionalText(80),
  startDate: optionalText(40),
  description: text(4000),
  name: text(120),
  company: optionalText(160),
  role: optionalText(120),
  email,
  phone,
  preferredContact: z.enum(contactMethods),
  files: filesField.optional(),
  consent: z.literal(true, { error: 'consent' }),
  ...baseFields,
})
export type StartProjectInput = z.infer<typeof startProjectSchema>
export type StartProjectFormValues = z.input<typeof startProjectSchema>

export const experienceBands = ['0-2', '3-5', '6-10', '10+'] as const

export const careersSchema = z.object({
  name: text(120),
  email,
  phone,
  position: text(160),
  discipline: z.enum([...disciplineCodes, 'other']),
  experience: z.enum(experienceBands),
  linkedin: z.string().trim().url('invalid').max(300).optional().or(z.literal('')),
  message: optionalText(4000),
  files: filesField.optional(),
  consent: z.literal(true, { error: 'consent' }),
  ...baseFields,
})
export type CareersInput = z.infer<typeof careersSchema>

/** Contact block shared by the client service request forms. */
const serviceContact = {
  name: text(120),
  company: optionalText(160),
  role: optionalText(120),
  email,
  phone,
  preferredContact: z.enum(contactMethods),
  files: filesField.optional(),
  consent: z.literal(true, { error: 'consent' }),
  ...baseFields,
}

const serviceSchemas = Object.fromEntries(serviceFormKeys.map((k) => [k, serviceSchema(k, serviceContact)])) as Record<ServiceFormKey, ReturnType<typeof serviceSchema>>

export const formSchemas = {
  contact: contactSchema,
  'start-project': startProjectSchema,
  careers: careersSchema,
  ...serviceSchemas,
} as const

/** Forms that must include at least one uploaded file when storage is available. */
export const formsRequiringFiles: FormType[] = ['careers']

export type FormType = keyof typeof formSchemas
