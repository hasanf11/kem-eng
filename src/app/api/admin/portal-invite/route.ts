import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getAdminUser, hasRole } from '@/lib/server/adminAuth'
import { supabaseAdmin } from '@/lib/server/storage'
import { site } from '@/lib/site'

export const dynamic = 'force-dynamic'

const body = z.object({ clientId: z.union([z.string(), z.number()]), email: z.string().email() })

/** Invites a client's portal user by email. People who already have an account get a password reset instead. */
export async function POST(req: Request) {
  const { payload, user } = await getAdminUser(req)
  if (!payload || !user) return NextResponse.json({ error: 'Sign in to the admin first.' }, { status: 401 })
  if (!hasRole(user, 'manager')) return NextResponse.json({ error: 'Only managers and administrators can do this.' }, { status: 403 })
  const parsed = body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  const email = parsed.data.email.toLowerCase()

  const client = await payload.findByID({ collection: 'clients', id: parsed.data.clientId, depth: 0, user, overrideAccess: false, disableErrors: true })
  if (!client?.portalUsers?.some((u) => u.email === email)) return NextResponse.json({ error: 'Save this email as a portal user first.' }, { status: 400 })

  const supabase = supabaseAdmin()
  if (!supabase) return NextResponse.json({ error: 'Supabase is not configured for this environment.' }, { status: 503 })
  const prefix = client.language && client.language !== 'en' ? `/${client.language}` : ''
  const redirectTo = (mode: string) => `${site.url}${prefix}/portal/auth?mode=${mode}`

  const { error } = await supabase.auth.admin.inviteUserByEmail(email, { redirectTo: redirectTo('invite') })
  if (!error) return NextResponse.json({ message: 'Invitation sent.' })
  if (error.code === 'email_exists' || /already been registered/i.test(error.message)) {
    const reset = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectTo('reset') })
    if (!reset.error) return NextResponse.json({ message: 'Already has an account: password reset email sent.' })
    return NextResponse.json({ error: reset.error.message }, { status: 502 })
  }
  return NextResponse.json({ error: error.message }, { status: 502 })
}
