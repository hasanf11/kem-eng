import { randomUUID } from 'crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { supabaseAdmin, uploadsBucket } from '@/lib/server/storage'
import { checkFile, uploadRules, type UploadKind } from '@/lib/uploads/config'

const body = z.object({
  kind: z.enum(Object.keys(uploadRules) as [UploadKind, ...UploadKind[]]),
  files: z
    .array(z.object({ name: z.string().min(1).max(200), size: z.number().int().positive() }))
    .min(1)
    .max(20),
})

function safeName(name: string) {
  const cleaned = name
    .normalize('NFKD')
    .replace(/[^\w.\- ]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
  return cleaned.slice(-120) || 'file'
}

/** Issues signed upload URLs so large files go straight to private storage. */
export async function POST(req: Request) {
  const ip = clientIp(req)
  if (!rateLimit(`sign:${ip}`, 20, 10 * 60 * 1000).ok) {
    return NextResponse.json({ ok: false, error: 'rateLimited' }, { status: 429 })
  }
  const client = supabaseAdmin()
  if (!client) return NextResponse.json({ ok: false, error: 'uploadsUnavailable' }, { status: 503 })

  const parsed = body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 })
  const { kind, files } = parsed.data
  const rule = uploadRules[kind]
  if (files.length > rule.maxFiles) return NextResponse.json({ ok: false, error: 'tooMany' }, { status: 400 })
  for (const f of files) {
    const problem = checkFile(kind, f)
    if (problem) return NextResponse.json({ ok: false, error: problem, file: f.name }, { status: 400 })
  }

  const month = new Date().toISOString().slice(0, 7)
  const bucket = uploadsBucket()
  const signed = []
  for (const f of files) {
    const path = `${kind}/${month}/${randomUUID()}/${safeName(f.name)}`
    const { data, error } = await client.storage.from(bucket).createSignedUploadUrl(path)
    if (error || !data) {
      console.error('[uploads] sign failed', error?.message)
      return NextResponse.json({ ok: false, error: 'server' }, { status: 500 })
    }
    signed.push({ name: f.name, size: f.size, path, url: data.signedUrl })
  }
  return NextResponse.json({ ok: true, files: signed })
}
