import { NextResponse } from 'next/server'
import { getAdminUser } from '@/lib/server/adminAuth'
import { signedDownloadUrl } from '@/lib/server/storage'

export const dynamic = 'force-dynamic'

/** Short-lived download link for a file a visitor attached to a request. Staff only. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string; index: string }> }) {
  const { payload, user } = await getAdminUser(req)
  if (!payload || !user) return new NextResponse('Sign in to the admin first', { status: 401 })
  const { id, index } = await params
  const doc = await payload.findByID({ collection: 'requests', id, depth: 0, user, overrideAccess: false, disableErrors: true })
  const file = doc?.files?.[Number(index)]
  if (!file?.path) return new NextResponse('Not found', { status: 404 })
  const url = await signedDownloadUrl(file.path, 60 * 5, file.name ?? undefined)
  if (!url) return new NextResponse('Storage is not configured', { status: 503 })
  return NextResponse.redirect(url, { status: 302, headers: { 'cache-control': 'no-store' } })
}
