import type { CollectionConfig } from 'payload'
import { allow, crud } from '../access'
import { disciplines } from '@/content/disciplines'
import { adminOptions, phaseStatuses, projectPhases, projectStatuses } from '@/lib/portal/constants'

/** A client's project as followed in the portal: progress by phase and discipline. */
export const ClientProjects: CollectionConfig = {
  slug: 'client-projects',
  labels: { singular: 'Client project', plural: 'Client projects' },
  admin: {
    group: 'Client portal',
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'currentPhase', 'status', 'updatedAt'],
  },
  access: { ...crud(['manager']), update: allow('manager', 'engineer'), read: allow('manager', 'engineer') },

  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', required: true, admin: { width: '60%' } },
        { name: 'reference', type: 'text', admin: { width: '40%', description: 'KEM project number' } },
      ],
    },
    { name: 'client', type: 'relationship', relationTo: 'clients', required: true },
    {
      type: 'row',
      fields: [
        { name: 'location', type: 'text', admin: { width: '34%' } },
        { name: 'status', type: 'select', required: true, defaultValue: 'active', options: adminOptions(projectStatuses), admin: { width: '33%', components: { Cell: '/payload/admin/cells#StatusCell' } } },
        { name: 'currentPhase', type: 'select', required: true, defaultValue: 'concept', options: adminOptions(projectPhases), admin: { width: '33%' } },
      ],
    },
    {
      name: 'phases',
      type: 'array',
      labels: { singular: 'Phase', plural: 'Phases' },
      admin: { description: 'One row per phase, in order. Progress is a percentage.', initCollapsed: true, components: { RowLabel: '/payload/admin/RowLabels#PhaseRowLabel' } },
      defaultValue: projectPhases.map((phase) => ({ phase, status: 'pending', progress: 0 })),
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'phase', type: 'select', required: true, options: adminOptions(projectPhases), admin: { width: '25%' } },
            { name: 'status', type: 'select', required: true, defaultValue: 'pending', options: adminOptions(phaseStatuses), admin: { width: '20%' } },
            { name: 'progress', type: 'number', min: 0, max: 100, defaultValue: 0, admin: { width: '15%' } },
            { name: 'start', type: 'date', admin: { width: '20%', date: { pickerAppearance: 'dayOnly' } } },
            { name: 'end', type: 'date', admin: { width: '20%', date: { pickerAppearance: 'dayOnly' } } },
          ],
        },
      ],
    },
    {
      name: 'disciplines',
      type: 'array',
      labels: { singular: 'Discipline', plural: 'Disciplines' },
      admin: { description: 'Design progress per discipline, in percent.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'code', type: 'select', required: true, options: disciplines.map((d) => ({ label: `${d.code} · ${d.name.en}`, value: d.code })), admin: { width: '50%' } },
            { name: 'progress', type: 'number', min: 0, max: 100, defaultValue: 0, admin: { width: '50%' } },
          ],
        },
      ],
    },
    {
      name: 'updates',
      label: 'Progress updates',
      type: 'array',
      labels: { singular: 'Update', plural: 'Updates' },
      admin: { description: 'Short notes the client sees on the project page, newest first.' },
      fields: [
        { name: 'date', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly' } } },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
    { name: 'submittals', type: 'join', collection: 'submittals', on: 'project', admin: { defaultColumns: ['number', 'title', 'status', 'code'] } },
    { name: 'documents', type: 'join', collection: 'client-files', on: 'project', admin: { defaultColumns: ['title', 'category', 'visibleToClient'] } },
    {
      type: 'collapsible',
      label: 'KEM contact for this project',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'managerName', type: 'text', admin: { width: '34%' } },
            { name: 'managerEmail', type: 'email', admin: { width: '33%' } },
            { name: 'managerPhone', type: 'text', admin: { width: '33%' } },
          ],
        },
      ],
    },
  ],
}
