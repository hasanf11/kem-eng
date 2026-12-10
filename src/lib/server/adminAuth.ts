import 'server-only'
import { roleOf, type StaffRole } from '@/payload/access'
import { getPayloadClient } from './payload'

/** The signed-in admin user (Payload session cookie), or null. */
export async function getAdminUser(req: Request) {
  const payload = await getPayloadClient()
  if (!payload) return { payload: null, user: null }
  const { user } = await payload.auth({ headers: req.headers })
  return { payload, user: user && user.collection === 'users' ? user : null }
}

/** True when the staff member is an administrator or has one of the given roles. */
export function hasRole(user: { role?: string | null; collection?: string } | null, ...roles: StaffRole[]) {
  const role = roleOf(user)
  return role === 'admin' || (role !== null && roles.includes(role))
}
