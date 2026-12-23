import type { CollectionConfig } from 'payload'
import { allow } from '../access'
import { disciplines } from '@/content/disciplines'
import { locations, projectTypes } from '@/lib/calculators/rates'

const label = (v: string) => v.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

/** Public project portfolio shown on the website. */
export const Portfolio: CollectionConfig = {
  slug: 'portfolio',
  labels: { singular: 'Project', plural: 'Projects' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    description: 'Projects shown on the website. Save as a draft to prepare one, publish to show it.',
    defaultColumns: ['title', 'sector', 'region', 'stage', 'featured', '_status'],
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
    { name: 'title', type: 'text', required: true, localized: true, admin: { components: { Cell: '/payload/admin/serverCells#ProjectCell' } } },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar', description: 'Used in the address, e.g. waterfront-tower' } },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar', description: 'Shown first on the website.', components: { Cell: '/payload/admin/cells#YesCell' } } },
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
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [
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
                  admin: { components: { Cell: '/payload/admin/cells#StatusCell' } },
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
            { name: 'services', type: 'array', labels: { singular: 'Service', plural: 'Services' }, admin: { initCollapsed: true, components: { RowLabel: '/payload/admin/RowLabels#TextRowLabel' } }, fields: [{ name: 'label', type: 'text', localized: true, required: true }] },
          ],
        },
        {
          label: 'Texts',
          fields: [
            { name: 'summary', type: 'textarea', required: true, localized: true },
            { name: 'description', type: 'array', labels: { singular: 'Paragraph', plural: 'Paragraphs' }, fields: [{ name: 'text', type: 'textarea', localized: true, required: true }] },
            {
              name: 'highlights',
              type: 'array',
              labels: { singular: 'Highlight', plural: 'Highlights' },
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
          ],
        },
        {
          label: 'Pictures and video',
          fields: [
            { name: 'cover', type: 'upload', relationTo: 'media' },
            { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
            { name: 'videoUrl', type: 'text', admin: { description: 'YouTube or Vimeo link, or a direct MP4 file address.' } },
          ],
        },
      ],
    },
  ],
}
