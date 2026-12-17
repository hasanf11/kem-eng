import { createServerClient } from '@supabase/ssr'
import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'
import { routing } from './i18n/routing'
import { isStagePreview, stageAllows } from './lib/stage'

const intl = createMiddleware(routing)

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const backend = /^\/(admin|api)(\/|$)/.test(pathname)

  if (isStagePreview()) {
    // Preview build: only the home page and the services pages are open.
    if (backend) {
      if (pathname.startsWith('/api')) return NextResponse.json({ error: 'Not available' }, { status: 404 })
      return NextResponse.redirect(new URL('/', request.url))
    }
    const { locale, allowed } = stageAllows(pathname)
    if (!allowed) return NextResponse.redirect(new URL(`${locale ? `/${locale}` : ''}/coming-soon`, request.url))
    const res = intl(request)
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return res
  }
  if (backend) return NextResponse.next()

  const response = intl(request)

  // Keep the client portal session fresh: Supabase rotates its tokens here, where cookies can be written.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (url && key && /\/portal(\/|$)/.test(request.nextUrl.pathname)) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          for (const c of list) response.cookies.set(c.name, c.value, c.options)
        },
      },
    })
    await supabase.auth.getUser()
  }
  return response
}

export const config = {
  // Skip Next internals and files with an extension. The admin and API routes pass straight through, except in a preview build.
  matcher: ['/((?!_next|_vercel|monitoring|.*\\..*).*)'],
}
