import { site } from './site'
import { isStagePreview } from './stage'

/**
 * Search engines index only the live site: a production deployment on KEM's own domain.
 * Preview deployments and test projects on *.vercel.app are kept out of search results.
 */
export function isIndexable() {
  if (isStagePreview()) return false
  const env = process.env.VERCEL_ENV
  if (env && env !== 'production') return false
  try {
    const { protocol, hostname } = new URL(site.url)
    return protocol === 'https:' && !hostname.endsWith('.vercel.app') && hostname !== 'localhost'
  } catch {
    return false
  }
}
