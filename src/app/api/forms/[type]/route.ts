import { NextResponse } from 'next/server'
import { formSchemas, formsRequiringFiles, type FormType } from '@/lib/forms/schemas'
import { storageConfigured } from '@/lib/server/storage'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { recordSubmission } from '@/lib/server/submissions'
import { verifyTurnstile } from '@/lib/server/turnstile'
import { summarize } from '@/lib/forms/summaries'
import { serviceFormKeys } from '@/lib/forms/serviceForms'
import { serviceFormLive } from '@/lib/services'

export async function POST(req: Request, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params
  const isService = (serviceFormKeys as readonly string[]).includes(type)
  if (!(type in formSchemas) || (isService && !serviceFormLive(type))) return NextResponse.json({ ok: false, error: 'unknown' }, { status: 404 })

  const ip = clientIp(req)
  const limit = rateLimit(`form:${ip}`, 6, 10 * 60 * 1000)
  if (!limit.ok) return NextResponse.json({ ok: false, error: 'rateLimited' }, { status: 429 })

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 })
  }

  const parsed = formSchemas[type as FormType].safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'invalid', issues: parsed.error.issues.map((i) => i.path.join('.')) }, { status: 400 })
  }
  const data = parsed.data as Record<string, unknown> & { turnstileToken?: string; website?: string; locale?: string }

  // Honeypot filled: pretend success, store nothing.
  if (data.website) return NextResponse.json({ ok: true })

  if (!(await verifyTurnstile(data.turnstileToken, ip))) {
    return NextResponse.json({ ok: false, error: 'captcha' }, { status: 400 })
  }

  // Service requests need files, unless the client asked for an NDA before sharing them.
  const filesRequired = formsRequiringFiles.includes(type as FormType) || (isService && !data.ndaFirst)
  if (filesRequired && storageConfigured() && !(data.files as unknown[] | undefined)?.length) {
    return NextResponse.json({ ok: false, error: 'invalid', issues: ['files'] }, { status: 400 })
  }

  const { turnstileToken: _t, website: _w, locale, consent: _c, ndaAccepted: _n, files, ...fields } = data
  try {
    const { id } = await recordSubmission({
      type,
      summary: summarize(type as FormType, fields),
      name: fields.name as string | undefined,
      email: fields.email as string | undefined,
      phone: fields.phone as string | undefined,
      company: fields.company as string | undefined,
      message: (fields.message as string | undefined) ?? undefined,
      details: fields,
      files: files as { name: string; path: string; size: number }[] | undefined,
      locale,
      ip,
    })
    return NextResponse.json({ ok: true, id })
  } catch (e) {
    console.error('[forms] failed to record submission', e)
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 })
  }
}
