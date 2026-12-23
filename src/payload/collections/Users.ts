import type { CollectionConfig } from 'payload'
import { adminField, adminOnly, roleOf, staff, staffRoles } from '../access'

/** KEM staff who sign in to the admin dashboard. */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Team',
    defaultColumns: ['name', 'email', 'role'],
    description: 'Staff accounts. Administrators manage accounts and roles.',
  },
  labels: { singular: 'Staff member', plural: 'Staff accounts' },
  auth: { maxLoginAttempts: 8, lockTime: 15 * 60 * 1000 },
  access: {
    read: staff,
    create: adminOnly,
    delete: adminOnly,
    // Everyone can update their own name and password; administrators can update anyone.
    update: ({ req, id }) => roleOf(req.user) === 'admin' || (Boolean(req.user) && String(req.user?.id) === String(id)),
    admin: ({ req }) => roleOf(req.user) !== null,
  },
  hooks: {
    beforeChange: [
      // The very first account manages the others, so it is always an administrator.
      async ({ data, operation, req }) => {
        if (operation === 'create' && (await req.payload.count({ collection: 'users', req })).totalDocs === 0) data.role = 'admin'
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'engineer',
      options: [...staffRoles],
      access: { create: adminField, update: adminField },
      admin: {
        description:
          'Administrator: everything. Manager: requests, clients, projects, submittals, content and rates. Engineer: client projects, submittals and documents. Content editor: projects gallery, media and site settings.',
      },
    },
  ],
}
