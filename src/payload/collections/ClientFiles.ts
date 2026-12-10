import type { CollectionConfig } from 'payload'
import { disciplines } from '@/content/disciplines'
import { adminOptions, documentCategories, projectPhases } from '@/lib/portal/constants'

/** Documents shared with a client in the portal. Stored in the private bucket; clients download through short-lived links. */
export const ClientFiles: CollectionConfig = {
  slug: 'client-files',
  labels: { singular: 'Client document', plural: 'Client documents' },
  admin: {
    group: 'Client portal',
    useAsTitle: 'title',
    defaultColumns: ['title', 'project', 'category', 'visibleToClient', 'updatedAt'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  upload: { staticDir: 'media/client-files' },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const shared = doc.visibleToClient && (operation === 'create' || !previousDoc?.visibleToClient)
        if (!shared || req.context?.silent) return
        try {
          const { notifyDocument } = await import('@/lib/portal/notify')
          await notifyDocument(req.payload, doc)
        } catch (e) {
          req.payload.logger.error(`[portal] document notification failed: ${e instanceof Error ? e.message : e}`)
        }
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'project', type: 'relationship', relationTo: 'client-projects', required: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'category', type: 'select', required: true, defaultValue: 'drawings', options: adminOptions(documentCategories), admin: { width: '34%' } },
        { name: 'discipline', type: 'select', options: disciplines.map((d) => ({ label: `${d.code} · ${d.name.en}`, value: d.code })), admin: { width: '33%' } },
        { name: 'phase', type: 'select', options: adminOptions(projectPhases), admin: { width: '33%' } },
      ],
    },
    { name: 'revision', type: 'text', admin: { description: 'e.g. Rev 02' } },
    { name: 'visibleToClient', type: 'checkbox', defaultValue: true, admin: { description: 'Untick to keep the file internal. Portal users are emailed when a file is shared.' } },
  ],
}
