import type { CollectionConfig } from 'payload'
import { legalPages } from '@/lib/legal/types'
import { allow } from '../access'
import { refreshSite } from '../revalidate'

const pageLabels: Record<(typeof legalPages)[number], string> = {
  terms: 'Terms of Use',
  privacy: 'Privacy Policy',
  cookies: 'Cookie Policy',
  disclaimer: 'Calculator and AI Disclaimer',
  'upload-terms': 'Upload Confidentiality Terms',
}

/**
 * KEM's own wording of a legal page. A published entry replaces the built-in
 * template text of that page.
 */
export const LegalPages: CollectionConfig = {
  slug: 'legal-pages',
  labels: { singular: 'Legal page', plural: 'Legal pages' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'page', 'updatedAt', '_status'],
    description: 'Until a page is published here, the site shows built-in template text marked for review.',
  },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: allow('manager'),
    update: allow('manager'),
    delete: allow('manager'),
  },
  versions: { drafts: true },
  hooks: { afterChange: [() => refreshSite()], afterDelete: [() => refreshSite()] },
  fields: [
    {
      name: 'page',
      type: 'select',
      required: true,
      unique: true,
      options: legalPages.map((v) => ({ label: pageLabels[v], value: v })),
      admin: { position: 'sidebar' },
    },
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'summary', type: 'textarea', localized: true, admin: { description: 'One or two sentences shown under the title.' } },
    { name: 'body', type: 'richText', required: true, localized: true },
  ],
}
