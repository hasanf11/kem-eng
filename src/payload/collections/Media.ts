import type { CollectionConfig } from 'payload'
import { allow } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo or video', plural: 'Photos and videos' },
  admin: { group: 'Content', description: 'Pictures and videos used on the website.' },
  access: { read: () => true, create: allow('manager', 'editor'), update: allow('manager', 'editor'), delete: allow('manager', 'editor') },
  upload: {
    mimeTypes: ['image/*', 'video/*'],
    imageSizes: [
      { name: 'thumb', width: 480 },
      { name: 'card', width: 960 },
      { name: 'hero', width: 1920 },
    ],
  },
  fields: [{ name: 'alt', label: 'Description of the picture', type: 'text', localized: true, admin: { description: 'Read aloud to visitors who cannot see the picture, and used by search engines.' } }],
}
