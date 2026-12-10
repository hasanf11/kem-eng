import type { MetadataRoute } from 'next'
import { isIndexable } from '@/lib/seo'
import { site } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/portal', '/*/portal', '/thank-you', '/*/thank-you'] },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  }
}
