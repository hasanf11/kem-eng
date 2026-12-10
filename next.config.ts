import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
]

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
    return [{ source: '/:path*', headers: securityHeaders }]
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

export default withAll
