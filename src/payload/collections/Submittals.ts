import type { CollectionConfig } from 'payload'
import { disciplines } from '@/content/disciplines'
import { adminOptions, submittalKinds, submittalStatuses } from '@/lib/portal/constants'
import { reviewCodes } from '@/lib/submittals/codes'

const codeLabels = { A: 'A · Approved', B: 'B · Approved as noted', C: 'C · Revise and resubmit', D: 'D · Rejected' } as const

/** Submittals KEM tracks for a client project, shown in the portal with their review code and history. */
export const Submittals: CollectionConfig = {
  slug: 'submittals',
  admin: {
    group: 'Client portal',
    useAsTitle: 'title',
    defaultColumns: ['number', 'title', 'project', 'status', 'code', 'updatedAt'],
    listSearchableFields: ['number', 'title'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, operation }) => {
        // A code belongs to a returned submittal only; resubmitting clears it.
        if (data.status && data.status !== 'returned') data.code = null
        // Keep a dated trail of every status, code or revision change.
        const changed =
          operation === 'create' || data.status !== originalDoc?.status || (data.code ?? null) !== (originalDoc?.code ?? null) || data.revision !== originalDoc?.revision
        if (changed) {
          const history = Array.isArray(data.history) ? data.history : (originalDoc?.history ?? [])
          data.history = [...history, { at: new Date().toISOString(), status: data.status, code: data.code ?? null, revision: data.revision ?? 0 }]
        }
        if (data.status === 'returned' && !data.returnedOn) data.returnedOn = new Date().toISOString()
        if (data.status === 'submitted' && !data.submittedOn) data.submittedOn = new Date().toISOString()
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (!doc.visibleToClient || doc.status === 'preparing') return
        const statusChanged = operation === 'create' || doc.status !== previousDoc?.status || (doc.code ?? null) !== (previousDoc?.code ?? null)
        if (!statusChanged) return
        try {
          const { notifySubmittal } = await import('@/lib/portal/notify')
          await notifySubmittal(req.payload, doc)
        } catch (e) {
          req.payload.logger.error(`[portal] submittal notification failed: ${e instanceof Error ? e.message : e}`)
        }
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'number', type: 'text', required: true, admin: { width: '30%', description: 'e.g. HV-MS-001' } },
        { name: 'title', type: 'text', required: true, admin: { width: '70%' } },
      ],
    },
    { name: 'project', type: 'relationship', relationTo: 'client-projects', required: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'kind', label: 'Type', type: 'select', required: true, defaultValue: 'materials', options: adminOptions(submittalKinds), admin: { width: '34%' } },
        { name: 'discipline', type: 'select', options: disciplines.map((d) => ({ label: `${d.code} · ${d.name.en}`, value: d.code })), admin: { width: '33%' } },
        { name: 'revision', type: 'number', min: 0, defaultValue: 0, admin: { width: '33%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'status', type: 'select', required: true, defaultValue: 'preparing', options: adminOptions(submittalStatuses), admin: { width: '50%' } },
        {
          name: 'code',
          label: 'Review code',
          type: 'select',
          options: reviewCodes.map((c) => ({ label: codeLabels[c], value: c })),
          admin: { width: '50%', condition: (data) => data?.status === 'returned' },
          validate: (value: unknown, { siblingData }: { siblingData: { status?: string } }) =>
            siblingData?.status === 'returned' && !value ? 'Choose the review code the consultant returned.' : true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'submittedOn', type: 'date', admin: { width: '34%', date: { pickerAppearance: 'dayOnly' } } },
        { name: 'dueOn', label: 'Response due', type: 'date', admin: { width: '33%', date: { pickerAppearance: 'dayOnly' } } },
        { name: 'returnedOn', type: 'date', admin: { width: '33%', date: { pickerAppearance: 'dayOnly' } } },
      ],
    },
    { name: 'comments', label: 'Comments for the client', type: 'textarea' },
    { name: 'documents', type: 'relationship', relationTo: 'client-files', hasMany: true, admin: { description: 'Submittal package and the returned review sheet.' } },
    { name: 'visibleToClient', type: 'checkbox', defaultValue: true },
    {
      name: 'history',
      type: 'array',
      admin: { readOnly: true, initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'at', type: 'date', admin: { width: '34%' } },
            { name: 'status', type: 'select', options: adminOptions(submittalStatuses), admin: { width: '22%' } },
            { name: 'code', type: 'select', options: reviewCodes.map((c) => ({ label: c, value: c })), admin: { width: '22%' } },
            { name: 'revision', type: 'number', admin: { width: '22%' } },
          ],
        },
      ],
    },
  ],
}
