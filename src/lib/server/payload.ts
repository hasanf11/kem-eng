import 'server-only'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

/** True when a database is configured for this environment. */
export function hasDatabase() {
  // Never connect while the site is being built: pages that need content render on request.
  if (process.env.NEXT_PHASE === 'phase-production-build') return false
  return Boolean(process.env.DATABASE_URI && process.env.PAYLOAD_SECRET)
}

/** Payload Local API, or null when no database is configured. */
export async function getPayloadClient(): Promise<Payload | null> {
  if (!hasDatabase()) return null
  return getPayload({ config })
}
