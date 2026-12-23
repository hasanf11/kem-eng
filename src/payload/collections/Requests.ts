import type { CollectionConfig } from 'payload'
import { crud } from '../access'

export const requestTypes = [
  { label: 'Contact message', value: 'contact' },
  { label: 'Start a project', value: 'start-project' },
  { label: 'Job application', value: 'careers' },
  { label: 'Check My Design', value: 'check-design' },
  { label: 'Tender evaluation', value: 'tender' },
  { label: 'Independent engineering report', value: 'report' },
  { label: 'Submittals & approval', value: 'submittals' },
] as const

/** Everything visitors send through the website. Created by the site only. */
export const Requests: CollectionConfig = {
  slug: 'requests',
  admin: {
    group: 'Requests',
    useAsTitle: 'summary',
    defaultColumns: ['summary', 'status', 'type', 'assignedTo', 'createdAt'],
    listSearchableFields: ['name', 'email', 'company', 'summary'],
    description: 'Everything sent through the website forms. New requests are also emailed to KEM.',
  },
  access: { ...crud(['manager'], ['engineer']), create: () => false },

  fields: [
    { name: 'summary', type: 'text', required: true, admin: { readOnly: true, className: 'kem-hide' } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      admin: { position: 'sidebar', components: { Cell: '/payload/admin/cells#StatusCell' } },
      options: [
        { label: 'New', value: 'new' },
        { label: 'In review', value: 'review' },
        { label: 'Quoted', value: 'quoted' },
        { label: 'In progress', value: 'progress' },
        { label: 'Done', value: 'done' },
        { label: 'Closed', value: 'closed' },
      ],
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', allowCreate: false, description: 'KEM staff member following up.', components: { Cell: '/payload/admin/serverCells#PersonCell' } },
    },
    { name: 'type', type: 'select', required: true, options: [...requestTypes], admin: { position: 'sidebar' } },
    { name: 'client', type: 'relationship', relationTo: 'clients', admin: { position: 'sidebar', description: 'Set when the request becomes a client project.' } },
    {
      name: 'overview',
      type: 'ui',
      admin: { components: { Field: '/payload/admin/RequestOverview#RequestOverview' } },
    },
    { name: 'internalNotes', type: 'textarea', admin: { description: 'Only visible to KEM staff.' } },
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
        {
          type: 'row',
          fields: [
            { name: 'locale', label: 'Website language', type: 'text', admin: { width: '50%', readOnly: true } },
            { name: 'ipHash', label: 'Sender check', type: 'text', admin: { width: '50%', readOnly: true } },
          ],
        },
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
  ],
  timestamps: true,
}
