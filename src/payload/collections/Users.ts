import type { CollectionConfig } from 'payload'

/** KEM staff who sign in to the admin dashboard. */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Team',
    defaultColumns: ['name', 'email', 'role'],
  },
  auth: true,
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'admin',
      options: [
        { label: 'Administrator', value: 'admin' },
      ],
    },
  ],
}
