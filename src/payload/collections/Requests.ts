import type { CollectionConfig } from 'payload'

export const requestTypes = [
  { label: 'Contact message', value: 'contact' },
  { label: 'Start a project', value: 'start-project' },
  { label: 'Job application', value: 'careers' },
  { label: 'C3 · Check My Design', value: 'check-design' },
  { label: 'C4 · Tender evaluation', value: 'tender' },
  { label: 'C5 · Independent engineering report', value: 'report' },
  { label: 'C6 · Submittals & approval', value: 'submittals' },
] as const

/** Everything visitors send through the website. Created by the site only. */
export const Requests: CollectionConfig = {
  slug: 'requests',
  admin: {
    group: 'Requests',
    useAsTitle: 'summary',
    defaultColumns: ['summary', 'type', 'status', 'assignedTo', 'createdAt'],
    listSearchableFields: ['name', 'email', 'company', 'summary'],
    description: 'Everything sent through the website forms. New requests are also emailed to KEM.',
  },
  access: {
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'type', type: 'select', required: true, options: [...requestTypes], admin: { width: '50%' } },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'new',
          admin: { width: '50%' },
          options: [
            { label: 'New', value: 'new' },
            { label: 'In review', value: 'review' },
            { label: 'Quoted', value: 'quoted' },
            { label: 'In progress', value: 'progress' },
            { label: 'Done', value: 'done' },
            { label: 'Closed', value: 'closed' },
          ],
        },
      ],
    },
    { name: 'summary', type: 'text', required: true, admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        { name: 'assignedTo', type: 'relationship', relationTo: 'users', admin: { width: '50%', description: 'KEM staff member following up.' } },
        { name: 'client', type: 'relationship', relationTo: 'clients', admin: { width: '50%', description: 'Set when the request becomes a client project.' } },
      ],
    },
    {
      name: 'overview',
      type: 'ui',
      admin: { components: { Field: '/payload/admin/RequestOverview#RequestOverview' } },
    },
    {
      type: 'collapsible',
      label: 'Submitted data',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', admin: { width: '33%', readOnly: true } },
            { name: 'email', type: 'email', admin: { width: '33%', readOnly: true } },
            { name: 'phone', type: 'text', admin: { width: '33%', readOnly: true } },
          ],
        },
        { name: 'company', type: 'text', admin: { readOnly: true } },
        { name: 'message', type: 'textarea', admin: { readOnly: true } },
        { name: 'details', type: 'json', admin: { hidden: true } },
        {
          name: 'files',
          type: 'array',
          admin: { readOnly: true, description: 'Files uploaded to private storage.' },
          fields: [
            { name: 'name', type: 'text' },
            { name: 'path', type: 'text' },
            { name: 'size', type: 'number' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'locale', type: 'text', admin: { width: '50%', readOnly: true } },
        { name: 'ipHash', type: 'text', admin: { width: '50%', readOnly: true } },
      ],
    },
    { name: 'internalNotes', type: 'textarea', admin: { description: 'Only visible to KEM staff.' } },
  ],
  timestamps: true,
}
