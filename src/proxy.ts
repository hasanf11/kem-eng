import { createServerClient } from '@supabase/ssr'
import createMiddleware from 'next-intl/middleware'
import type { NextRequest } from 'next/server'
import { routing } from './i18n/routing'

const intl = createMiddleware(routing)

export default async function proxy(request: NextRequest) {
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
  // Skip the admin, API routes, Next internals and files with an extension.
  matcher: ['/((?!api|admin|_next|_vercel|monitoring|.*\\..*).*)'],
}
