import type { CollectionConfig } from 'payload'
import { disciplines } from '@/content/disciplines'
import { insightCategories } from '@/lib/insights/types'
import { allow } from '../access'
import { refreshSite } from '../revalidate'

const categoryLabels: Record<(typeof insightCategories)[number], string> = {
  guides: 'Guides',
  standards: 'Codes and standards',
  costs: 'Costs and budgets',
  projects: 'Project stories',
  news: 'News',
}

/** Articles shown under Insights. */
export const Insights: CollectionConfig = {
  slug: 'insights',
  labels: { singular: 'Article', plural: 'Insights' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    description: 'Articles for the Insights page. Save as a draft to preview, publish to show it on the site.',
  },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: allow('manager', 'editor'),
    update: allow('manager', 'editor'),
    delete: allow('manager', 'editor'),
  },
  versions: { drafts: true },
  hooks: { afterChange: [() => refreshSite()], afterDelete: [() => refreshSite()] },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Used in the address, e.g. chilled-water-or-vrf' },
      validate: (v: string | null | undefined) => (v && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) ? true : 'Use lowercase letters, numbers and hyphens only.'),
    },
    { name: 'excerpt', type: 'textarea', required: true, localized: true, admin: { description: 'One or two sentences shown on the list and in search results.' } },
    {
      type: 'row',
      fields: [
        { name: 'category', type: 'select', required: true, defaultValue: 'guides', options: insightCategories.map((v) => ({ label: categoryLabels[v], value: v })) },
        { name: 'disciplines', type: 'select', hasMany: true, options: disciplines.map((d) => ({ label: `${d.code} · ${d.name.en}`, value: d.code })) },
      ],
    },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText', required: true, localized: true },
    { name: 'publishedAt', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } } },
    { name: 'author', type: 'text', defaultValue: 'KEM Engineering', admin: { position: 'sidebar' } },
  ],
}
