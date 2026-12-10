import type { CollectionConfig } from 'payload'
import { faqCategories } from '@/lib/insights/types'
import { allow } from '../access'
import { refreshSite } from '../revalidate'

const categoryLabels: Record<(typeof faqCategories)[number], string> = {
  general: 'About KEM',
  services: 'Services',
  fees: 'Fees',
  process: 'Working together',
  tools: 'Online tools',
  portal: 'Client portal',
}

/** Questions and answers on the FAQ page. */
export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'Question', plural: 'FAQ' },
  admin: { group: 'Content', useAsTitle: 'question', defaultColumns: ['question', 'category', 'order', '_status'] },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: allow('manager', 'editor'),
    update: allow('manager', 'editor'),
    delete: allow('manager', 'editor'),
  },
  versions: { drafts: true },
  hooks: { afterChange: [() => refreshSite()], afterDelete: [() => refreshSite()] },
  defaultSort: 'order',
  fields: [
    { name: 'question', type: 'text', required: true, localized: true },
    { name: 'answer', type: 'textarea', required: true, localized: true, admin: { description: 'Plain text. Leave a blank line between paragraphs.' } },
    { name: 'category', type: 'select', required: true, defaultValue: 'general', options: faqCategories.map((v) => ({ label: categoryLabels[v], value: v })) },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar', description: 'Lower numbers are shown first.' } },
  ],
}
