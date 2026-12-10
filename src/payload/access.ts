import type { Access, FieldAccess } from 'payload'

/**
 * Staff roles:
 * - admin: everything, including staff accounts and settings
 * - manager: requests, clients, projects, submittals, documents, content and rates
 * - engineer: client projects, submittals and documents; reads requests
 * - editor: website content (projects gallery, media, site settings)
 */
export const staffRoles = [
  { label: 'Administrator', value: 'admin' },
  { label: 'Manager', value: 'manager' },
  { label: 'Engineer', value: 'engineer' },
  { label: 'Content editor', value: 'editor' },
] as const
export type StaffRole = (typeof staffRoles)[number]['value']

type WithRole = { role?: string | null; collection?: string } | null | undefined

export function roleOf(user: WithRole): StaffRole | null {
  return user && user.collection === 'users' ? ((user.role as StaffRole) ?? null) : null
}

/** Access for the given roles; administrators always pass. */
export const allow =
  (...roles: StaffRole[]): Access =>
  ({ req }) => {
    const role = roleOf(req.user)
    return role === 'admin' || (role !== null && roles.includes(role))
  }

export const staff: Access = ({ req }) => roleOf(req.user) !== null
export const adminOnly: Access = allow()
export const adminField: FieldAccess = ({ req }) => roleOf(req.user) === 'admin'

/** Collection permissions for a group of roles, with optional read access for more roles. */
export function crud(write: StaffRole[], read: StaffRole[] = write) {
  return { read: allow(...read, ...write), create: allow(...write), update: allow(...write), delete: allow(...write) }
}
