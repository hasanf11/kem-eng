import { readFile } from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/server/payload'
import { getPortalProjects, getPortalUser } from '@/lib/portal/server'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { signedDownloadUrl, storageConfigured } from '@/lib/server/storage'

export const dynamic = 'force-dynamic'

/** Downloads a portal document after checking that it belongs to one of the user's projects. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!rateLimit(`portal-file:${clientIp(req)}`, 120, 10 * 60 * 1000).ok) return new NextResponse('Too many requests', { status: 429 })
  const user = await getPortalUser()
  if (!user) return new NextResponse('Sign in required', { status: 401 })
  const { id } = await params
  const payload = await getPayloadClient()
  if (!payload || !/^\d+$/.test(id)) return new NextResponse('Not found', { status: 404 })

  const file = await payload.findByID({ collection: 'client-files', id, depth: 0, overrideAccess: true, disableErrors: true })
  const projects = await getPortalProjects(user.email)
  const projectId = typeof file?.project === 'object' ? file?.project?.id : file?.project
  if (!file || !file.filename || !file.visibleToClient || !projects.some((p) => p.id === projectId)) {
    return new NextResponse('Not found', { status: 404 })
  }

  if (storageConfigured() && process.env.S3_BUCKET) {
    const prefix = (file as { prefix?: string }).prefix || 'portal'
    const url = await signedDownloadUrl(`${prefix}/${file.filename}`, 60 * 5, file.filename)
    if (!url) return new NextResponse('File unavailable', { status: 502 })
    return NextResponse.redirect(url, { status: 302, headers: { 'cache-control': 'no-store' } })
  }

  // Local development: files are kept on disk.
  try {
    const data = await readFile(path.join(process.cwd(), 'media/client-files', path.basename(file.filename)))
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'content-type': file.mimeType || 'application/octet-stream',
        'content-disposition': `attachment; filename="${encodeURIComponent(file.filename)}"`,
        'cache-control': 'no-store',
      },
    })
  } catch {
    return new NextResponse('File unavailable', { status: 404 })
  }
}
