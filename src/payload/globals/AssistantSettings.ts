import type { GlobalConfig } from 'payload'
import { allow } from '../access'
import { refreshSite } from '../revalidate'

/** Settings for the "Ask KEM" assistant on the website. */
export const AssistantSettings: GlobalConfig = {
  slug: 'assistant-settings',
  label: 'AI assistant',
  admin: {
    group: 'Website',
    description:
      'The website assistant answers general MEP questions and points visitors to KEM services. Conversations are not stored; only token usage is counted.',
  },
  access: { read: allow('manager'), update: allow('manager') },
  hooks: { afterChange: [() => refreshSite()] },
  fields: [
    { name: 'enabled', type: 'checkbox', label: 'Assistant is switched on', defaultValue: true },
    {
      type: 'row',
      fields: [
        {
          name: 'monthlyLimitUsd',
          type: 'number',
          label: 'Monthly spend limit (USD)',
          required: true,
          min: 0,
          defaultValue: 50,
          admin: {
            width: '50%',
            description: 'When this month’s usage reaches the limit, visitors are pointed to WhatsApp and the contact form until the next month.',
          },
        },
        {
          name: 'messagesPerVisitor',
          type: 'number',
          label: 'Messages per visitor per day',
          required: true,
          min: 1,
          defaultValue: 30,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Extra knowledge',
      admin: {
        rows: 8,
        description:
          'Short facts the assistant may share, one per line: for example office hours, current services or areas covered. Do not add prices, client names or anything confidential.',
      },
    },
    {
      name: 'usage',
      type: 'ui',
      admin: { components: { Field: '/payload/admin/AssistantUsage#AssistantUsage' } },
    },
  ],
}
