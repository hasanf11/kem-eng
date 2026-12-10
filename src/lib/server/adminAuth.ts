import 'server-only'
import { getPayloadClient } from './payload'

/** The signed-in admin user (Payload session cookie), or null. */
export async function getAdminUser(req: Request) {
  const payload = await getPayloadClient()
  if (!payload) return { payload: null, user: null }
  const { user } = await payload.auth({ headers: req.headers })
  return { payload, user: user && user.collection === 'users' ? user : null }
}
