import type { CollectionConfig } from 'payload'

/** Client companies, and the people who may sign in to the client portal for them. */
export const Clients: CollectionConfig = {
  slug: 'clients',
  admin: {
    group: 'Client portal',
    useAsTitle: 'name',
    defaultColumns: ['name', 'contactName', 'updatedAt'],
    description: 'A person signs in to the portal with an email listed here. Create their sign-in from the Supabase dashboard (Authentication › Invite user).',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'name', label: 'Company', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'contactName', type: 'text', admin: { width: '50%' } },
        { name: 'contactPhone', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      name: 'portalUsers',
      label: 'Portal users',
      type: 'array',
      labels: { singular: 'Portal user', plural: 'Portal users' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'email',
              type: 'email',
              required: true,
              admin: { width: '50%' },
              hooks: { beforeChange: [({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)] },
            },
            { name: 'name', type: 'text', admin: { width: '50%' } },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'language',
          type: 'select',
          defaultValue: 'en',
          options: [
            { label: 'English', value: 'en' },
            { label: 'العربية', value: 'ar' },
            { label: 'Français', value: 'fr' },
          ],
          admin: { width: '50%', description: 'Language of portal emails.' },
        },
        { name: 'notifications', type: 'checkbox', defaultValue: true, label: 'Email portal users about new submittal results and documents', admin: { width: '50%' } },
      ],
    },
    {
      name: 'invite',
      type: 'ui',
      admin: { components: { Field: '/payload/admin/PortalInvite#PortalInvite' } },
    },
    { name: 'projects', type: 'join', collection: 'client-projects', on: 'client', admin: { defaultColumns: ['title', 'currentPhase', 'status'] } },
    { name: 'notes', type: 'textarea', admin: { description: 'Internal, never shown to the client.' } },
  ],
}
