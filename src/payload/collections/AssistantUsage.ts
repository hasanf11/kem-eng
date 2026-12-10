import type { CollectionConfig } from 'payload'
import { allow } from '../access'

/** Assistant token usage and cost per calendar month (UTC). Written by the website only. */
export const AssistantUsage: CollectionConfig = {
  slug: 'assistant-usage',
  labels: { singular: 'Assistant usage', plural: 'Assistant usage' },
  admin: {
    useAsTitle: 'month',
    group: 'Website',
    defaultColumns: ['month', 'requests', 'costUsd', 'updatedAt'],
    description: 'Monthly totals for the AI assistant. Kept for budgeting; no conversation text is stored.',
  },
  access: { read: allow('manager'), create: () => false, update: () => false, delete: allow() },
  fields: [
    { name: 'month', type: 'text', required: true, unique: true, index: true, admin: { readOnly: true, description: 'YYYY-MM' } },
    {
      type: 'row',
      fields: [
        { name: 'requests', type: 'number', defaultValue: 0, admin: { readOnly: true } },
        { name: 'inputTokens', type: 'number', defaultValue: 0, admin: { readOnly: true } },
        { name: 'outputTokens', type: 'number', defaultValue: 0, admin: { readOnly: true } },
        { name: 'costUsd', type: 'number', label: 'Cost (USD)', defaultValue: 0, admin: { readOnly: true, step: 0.0001 } },
      ],
    },
  ],
}
