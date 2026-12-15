import type { GlobalConfig } from 'payload'
import { allow } from '../access'
import { refreshSite } from '../revalidate'

/** Company details shown across the website. Empty fields fall back to the built-in sample values. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: {
    group: 'Website',
    description: 'Contact details, headline figures and partners shown on every page. Leave a field empty to keep the current sample value.',
  },
  access: { read: () => true, update: allow('manager', 'editor') },
  hooks: { afterChange: [() => refreshSite()] },
  fields: [
    {
      type: 'collapsible',
      label: 'Contact',
      fields: [
        { name: 'contactPerson', type: 'text', admin: { placeholder: 'Eng. Wael Kassir' } },
        {
          type: 'row',
          fields: [
            { name: 'email', type: 'email', admin: { width: '50%' } },
            { name: 'phone', type: 'text', admin: { width: '50%', placeholder: '+961 3 814 078' } },
          ],
        },
        {
          name: 'whatsapp',
          type: 'text',
          label: 'WhatsApp number',
          admin: { description: 'International format with country code, for example +961 70 000 000.' },
        },
        {
          type: 'row',
          fields: [
            { name: 'addressLine', type: 'text', label: 'Address', admin: { width: '50%' } },
            { name: 'country', type: 'text', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'office2Address', type: 'text', label: 'Second office address', admin: { width: '34%', placeholder: 'The Urban, Osu, Accra' } },
            { name: 'office2Country', type: 'text', label: 'Second office country', admin: { width: '33%', placeholder: 'Ghana' } },
            { name: 'office2Phone', type: 'text', label: 'Second office phone', admin: { width: '33%', placeholder: '+233 55 990 4770' } },
          ],
        },
        { name: 'mapQuery', type: 'text', label: 'Map search', admin: { description: 'What the map on the contact page searches for, for example "KEM Engineering, Beirut".' } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Social links',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'instagram', type: 'text', admin: { width: '50%', placeholder: 'https://www.instagram.com/…' } },
            { name: 'linkedin', type: 'text', admin: { width: '50%', placeholder: 'https://www.linkedin.com/company/…' } },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Headline figures',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'yearsExperience', type: 'number', label: 'Years of experience', min: 1, admin: { width: '50%' } },
            { name: 'projectsCount', type: 'number', label: 'Projects delivered', min: 1, admin: { width: '50%' } },
            { name: 'countriesCount', type: 'number', label: 'Countries of delivery', min: 1, admin: { width: '50%' } },
          ],
        },
        {
          name: 'partners',
          type: 'array',
          labels: { singular: 'Partner', plural: 'Partners' },
          admin: { description: 'Manufacturer and technology partners shown on the home page.' },
          fields: [{ name: 'name', type: 'text', required: true }],
        },
      ],
    },
  ],
}
