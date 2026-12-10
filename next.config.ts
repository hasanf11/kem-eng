import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { withSentryConfig } from '@sentry/nextjs/config'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
]

/** Origin of a configured URL, or nothing when it is not set. */
function originOf(url: string | undefined) {
  try {
    return url ? [new URL(url).origin] : []
  } catch {
    return []
  }
}

const sentryHost = (() => {
  try {
    const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN
    return dsn ? [`https://${new URL(dsn).host}`] : []
  } catch {
    return []
  }
})()
const supabase = originOf(process.env.NEXT_PUBLIC_SUPABASE_URL)

/**
 * Content Security Policy for the website (the admin keeps Payload's defaults).
 * Lists every outside service the site loads: Turnstile, Google Analytics, Sentry,
 * Supabase uploads and the click-to-play embeds (Instagram, YouTube, Vimeo, Google Maps).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'production' ? '' : " 'unsafe-eval'"} https://challenges.cloudflare.com https://www.googletagmanager.com https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob: https:",
  [
    "connect-src 'self'",
    ...supabase,
    ...supabase.map((o) => o.replace(/^http/, 'ws')),
    'https://*.supabase.co',
    'https://*.google-analytics.com',
    'https://*.analytics.google.com',
    'https://www.googletagmanager.com',
    'https://challenges.cloudflare.com',
    'https://vitals.vercel-insights.com',
    ...sentryHost,
  ].join(' '),
  "frame-src 'self' https://challenges.cloudflare.com https://www.instagram.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https://') ? ['upgrade-insecure-requests'] : []),
].join('; ')

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The calculator PDF reads its Arabic font from disk.
  outputFileTracingIncludes: { '/api/calculators/pdf': ['./src/lib/pdf/fonts/*.ttf'] },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/((?!admin).*)', headers: [{ key: 'Content-Security-Policy', value: csp }] },
    ]
  },
}

const withAll = withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false })

/**
 * Payload asks every page for the colour-scheme client hint with Critical-CH.
 * Browsers answer by restarting the navigation, which follows redirect chains a second time
 * and burns one-time links (portal invitations, sign-in and reset emails).
 * The hint is only used by the admin, so it is limited to the admin here.
 */
const baseHeaders = withAll.headers
withAll.headers = async () => {
  const all = (await baseHeaders?.()) ?? []
  return all.flatMap((rule) => {
    const hint = rule.headers.filter((h) => ['Accept-CH', 'Critical-CH'].includes(h.key) || (h.key === 'Vary' && h.value === 'Sec-CH-Prefers-Color-Scheme'))
    if (!hint.length) return [rule]
    const rest = rule.headers.filter((h) => !hint.includes(h))
    return [...(rest.length ? [{ ...rule, headers: rest }] : []), { ...rule, source: '/admin/:path*', headers: hint }]
  })
}

/** Sentry uploads source maps at build time when SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT are set. */
export default process.env.NEXT_PUBLIC_SENTRY_DSN
  ? withSentryConfig(withAll, { silent: true, telemetry: false, widenClientFileUpload: true, sourcemaps: { deleteSourcemapsAfterUpload: true } })
  : withAll
