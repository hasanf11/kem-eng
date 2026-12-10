import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { cache } from 'react'
import { getPayloadClient } from '@/lib/server/payload'
import type { Client, ClientFile, ClientProject } from '@/payload-types'
import { portalAuthConfigured, supabaseAnonKey, supabaseUrl } from './supabase'

export async function portalServerClient() {
  if (!portalAuthConfigured()) return null
  const store = await cookies()
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const c of list) store.set(c.name, c.value, c.options)
        } catch {
          // Server components cannot set cookies; the proxy refreshes the session instead.
        }
      },
    },
  })
}

export type PortalUser = { id: string; email: string }

/** The signed-in portal user, verified with Supabase. */
export const getPortalUser = cache(async (): Promise<PortalUser | null> => {
  const supabase = await portalServerClient()
  if (!supabase) return null
  const { data } = await supabase.auth.getUser()
  const email = data.user?.email?.toLowerCase()
  return data.user && email ? { id: data.user.id, email } : null
})

/** Client companies whose portal users include this email. */
export const getClientsFor = cache(async (email: string): Promise<Client[]> => {
  const payload = await getPayloadClient()
  if (!payload) return []
  const res = await payload.find({ collection: 'clients', where: { 'portalUsers.email': { equals: email.toLowerCase() } }, limit: 20, depth: 0, overrideAccess: true })
  return res.docs
})

/** Projects of the client companies the user belongs to. */
export const getPortalProjects = cache(async (email: string): Promise<ClientProject[]> => {
  const clients = await getClientsFor(email)
  if (!clients.length) return []
  const payload = (await getPayloadClient())!
  const res = await payload.find({
    collection: 'client-projects',
    where: { client: { in: clients.map((c) => c.id) } },
    sort: '-updatedAt',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })
  return res.docs
})

/** One project, only if the user may see it. */
export async function getPortalProject(email: string, id: string): Promise<ClientProject | null> {
  const projects = await getPortalProjects(email)
  return projects.find((p) => String(p.id) === id) ?? null
}

export async function getProjectFiles(projectId: number | string): Promise<ClientFile[]> {
  const payload = await getPayloadClient()
  if (!payload) return []
  const res = await payload.find({
    collection: 'client-files',
    where: { and: [{ project: { equals: projectId } }, { visibleToClient: { equals: true } }] },
    sort: '-createdAt',
    limit: 300,
    depth: 0,
    overrideAccess: true,
  })
  return res.docs
}

/** Overall progress: the average of the phase percentages, or of the disciplines if no phase is filled in. */
export function overallProgress(p: ClientProject) {
  const phases = p.phases ?? []
  if (phases.length) return Math.round(phases.reduce((s, x) => s + (x.status === 'done' ? 100 : (x.progress ?? 0)), 0) / phases.length)
  const disc = p.disciplines ?? []
  return disc.length ? Math.round(disc.reduce((s, x) => s + (x.progress ?? 0), 0) / disc.length) : 0
}

/** Submittals of a project that the client may see, newest first. */
export async function getProjectSubmittals(projectId: number | string) {
  const payload = await getPayloadClient()
  if (!payload) return []
  const res = await payload.find({
    collection: 'submittals',
    where: { and: [{ project: { equals: projectId } }, { visibleToClient: { equals: true } }, { status: { not_equals: 'preparing' } }] },
    sort: 'number',
    limit: 500,
    depth: 1,
    overrideAccess: true,
  })
  return res.docs
}

/** Submittals awaiting a review code, per project, for the dashboard. */
export async function countAwaitingSubmittals(projectIds: (number | string)[]) {
  const payload = await getPayloadClient()
  const out = new Map<number | string, number>()
  if (!payload || !projectIds.length) return out
  const res = await payload.find({
    collection: 'submittals',
    where: { and: [{ project: { in: projectIds } }, { visibleToClient: { equals: true } }, { status: { in: ['submitted', 'underReview'] } }] },
    limit: 1000,
    depth: 0,
    overrideAccess: true,
    select: { project: true },
  })
  for (const s of res.docs) {
    const id = typeof s.project === 'object' ? s.project.id : s.project
    out.set(id, (out.get(id) ?? 0) + 1)
  }
  return out
}
