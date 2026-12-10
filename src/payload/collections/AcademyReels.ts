import type { CollectionConfig } from 'payload'
import { disciplines } from '@/content/disciplines'
import { academyTopics, parseInstagramUrl } from '@/lib/academy/reels'
import { allow } from '../access'
import { refreshSite } from '../revalidate'

const topicLabels: Record<(typeof academyTopics)[number], string> = {
  basics: 'Basics',
  design: 'Design tips',
  site: 'On site',
  codes: 'Codes and standards',
  products: 'Products and systems',
  maintenance: 'Operation and maintenance',
}

/** Instagram reels shown in the Academy, added by pasting their public links. */
export const AcademyReels: CollectionConfig = {
  slug: 'academy-reels',
  labels: { singular: 'Academy reel', plural: 'Academy' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'discipline', 'topic', 'order', '_status'],
    description: 'Paste the public link of a KEM Instagram reel or post (Share → Copy link). No Instagram login is used.',
  },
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
    {
      name: 'url',
      type: 'text',
      label: 'Instagram link',
      required: true,
      admin: { placeholder: 'https://www.instagram.com/reel/…' },
      validate: (v: string | null | undefined) =>
        (v && parseInstagramUrl(v)) ? true : 'Paste a public Instagram reel or post link, for example https://www.instagram.com/reel/ABC123/',
    },
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'summary', type: 'textarea', localized: true, admin: { description: 'One or two sentences on what the reel teaches.' } },
    {
      type: 'row',
      fields: [
        { name: 'discipline', type: 'select', required: true, options: disciplines.map((d) => ({ label: `${d.code} · ${d.name.en}`, value: d.code })) },
        { name: 'topic', type: 'select', required: true, options: academyTopics.map((v) => ({ label: topicLabels[v], value: v })) },
      ],
    },
    { name: 'cover', type: 'upload', relationTo: 'media', admin: { description: 'Optional still image shown before the reel is played.' } },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar', description: 'Lower numbers are shown first.' } },
  ],
}
