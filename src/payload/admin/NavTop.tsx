import type { ServerProps } from 'payload'
import { roleOf } from '../access'
import { NavTopClient } from './NavTopClient'

/** Top of the admin menu: the brand, the dashboard link and how many requests are waiting. */
export async function NavTop({ payload, user }: ServerProps) {
  const role = roleOf(user)
  const waiting = role && role !== 'editor' ? (await payload.count({ collection: 'requests', where: { status: { equals: 'new' } }, user, overrideAccess: false })).totalDocs : 0
  return <NavTopClient waiting={waiting} />
}
