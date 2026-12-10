import { NextResponse } from 'next/server'
import { getAdminUser, hasRole } from '@/lib/server/adminAuth'

export const dynamic = 'force-dynamic'

/** Turns a website request into a client company and a client project, and links them to the request. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { payload, user } = await getAdminUser(req)
  if (!payload || !user) return NextResponse.json({ error: 'Sign in to the admin first.' }, { status: 401 })
  if (!hasRole(user, 'manager')) return NextResponse.json({ error: 'Only managers and administrators can do this.' }, { status: 403 })
  const { id } = await params
  const request = await payload.findByID({ collection: 'requests', id, depth: 0, user, overrideAccess: false, disableErrors: true })
  if (!request) return NextResponse.json({ error: 'Request not found.' }, { status: 404 })
  if (request.client) return NextResponse.json({ error: 'This request is already linked to a client.' }, { status: 409 })

  const details = (request.details ?? {}) as Record<string, unknown>
  const email = request.email?.trim().toLowerCase()
  const companyName = request.company?.trim() || request.name?.trim() || 'New client'

  // Reuse the client company if one of its portal users already has this email.
  const existing = email ? await payload.find({ collection: 'clients', where: { 'portalUsers.email': { equals: email } }, limit: 1, depth: 0, user, overrideAccess: false }) : null
  const client =
    existing?.docs[0] ??
    (await payload.create({
      collection: 'clients',
      user,
      overrideAccess: false,
      data: {
        name: companyName,
        contactName: request.name ?? undefined,
        contactPhone: request.phone ?? undefined,
        language: (['en', 'ar', 'fr'].includes(request.locale ?? '') ? request.locale : 'en') as 'en' | 'ar' | 'fr',
        portalUsers: email ? [{ email, name: request.name ?? undefined }] : [],
      },
    }))

  const title = String(details.projectName || '').trim() || request.summary.split(' · ')[0] || companyName
  const location = [details.city, details.location].filter((v) => typeof v === 'string' && v).join(', ')
  const project = await payload.create({
    collection: 'client-projects',
    user,
    overrideAccess: false,
    data: {
      title,
      client: client.id,
      location: location || undefined,
      status: 'active',
      currentPhase: 'concept',
      disciplines: Array.isArray(details.disciplines) ? (details.disciplines as string[]).map((code) => ({ code: code as 'HV', progress: 0 })) : [],
    },
  })
  await payload.update({ collection: 'requests', id, user, overrideAccess: false, data: { client: client.id, status: request.status === 'new' ? 'progress' : request.status } })
  return NextResponse.json({ clientId: client.id, projectId: project.id })
}
