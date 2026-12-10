import type { CollectionConfig } from 'payload'
import { allow } from '../access'
import { disciplines } from '@/content/disciplines'
import { locations, projectTypes } from '@/lib/calculators/rates'

const label = (v: string) => v.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

/** Public project portfolio shown on the website. */
export const Portfolio: CollectionConfig = {
  slug: 'portfolio',
  labels: { singular: 'Portfolio project', plural: 'Portfolio' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'sector', 'region', 'status', 'featured', '_status'],
  },
  access: {
    // Visitors only ever see published projects.
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: allow('manager', 'editor'),
    update: allow('manager', 'editor'),
    delete: allow('manager', 'editor'),
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar', description: 'Used in the address, e.g. waterfront-tower' } },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
    {
      name: 'caseStudy',
      type: 'select',
      admin: { position: 'sidebar', description: 'Attach one of the interactive 3D case studies.' },
      options: [
        { label: 'Tower', value: 'tower' },
        { label: 'Hospital', value: 'hospital' },
        { label: 'Resort', value: 'resort' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'sector', type: 'select', required: true, options: projectTypes.map((v) => ({ label: label(v), value: v })) },
        { name: 'region', type: 'select', required: true, options: locations.map((v) => ({ label: label(v), value: v })) },
        {
          name: 'stage',
          type: 'select',
          required: true,
          defaultValue: 'completed',
          options: [
            { label: 'Completed', value: 'completed' },
            { label: 'Under construction', value: 'construction' },
            { label: 'In design', value: 'design' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'country', type: 'text', localized: true },
        { name: 'city', type: 'text', localized: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'year', type: 'number' },
        { name: 'areaM2', label: 'Area (m²)', type: 'number' },
        { name: 'floors', type: 'number' },
      ],
    },
    { name: 'disciplines', type: 'select', hasMany: true, options: disciplines.map((d) => ({ label: `${d.code} · ${d.name.en}`, value: d.code })) },
    { name: 'services', type: 'array', fields: [{ name: 'label', type: 'text', localized: true, required: true }] },
    { name: 'summary', type: 'textarea', required: true, localized: true },
    { name: 'description', type: 'array', labels: { singular: 'Paragraph', plural: 'Paragraphs' }, fields: [{ name: 'text', type: 'textarea', localized: true, required: true }] },
    {
      name: 'highlights',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', localized: true, required: true },
            { name: 'value', type: 'text', required: true },
          ],
        },
      ],
    },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'videoUrl', type: 'text', admin: { description: 'YouTube or Vimeo link, or a direct MP4 file address.' } },
  ],
}
