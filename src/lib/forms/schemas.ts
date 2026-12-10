import { z } from 'zod'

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

export const formSchemas = {
  contact: contactSchema,
} as const

export type FormType = keyof typeof formSchemas
