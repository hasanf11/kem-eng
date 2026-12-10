import 'server-only'
import { redirect } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { getClientsFor, getPortalUser } from './server'

/** Signed-in portal user with their companies; sends visitors who are not signed in to the login page. */
export async function requirePortalUser(locale: Locale) {
  const user = await getPortalUser()
  if (!user) return redirect({ href: '/portal/login', locale })
  const clients = await getClientsFor(user.email)
  return { user, clients }
}
