import type { CollectionConfig, Field, GlobalConfig } from 'payload'
import { labels } from './labels'

/** "portalUsers" as "Portal users". */
const words = (name: string) => name.replace(/([A-Z])/g, (c) => ` ${c.toLowerCase()}`).replace(/^./, (c) => c.toUpperCase())

/** English text with its Arabic and French from `labels`; text without a translation stays English. */
export const say = (en: string) => ({ en: labels[en]?.en ?? en, ar: labels[en]?.ar ?? en, fr: labels[en]?.fr ?? en })
const any = <T>(v: T) => (typeof v === 'string' ? say(v) : v)

type Loose = Record<string, unknown> & { admin?: Record<string, unknown>; fields?: Field[]; tabs?: Loose[]; labels?: Record<string, unknown>; options?: unknown[] }

function localizeField(input: Field): Field {
  const f = { ...input } as unknown as Loose
  if (f.type === 'ui' || f.name === '_status') return input
  if (f.label === undefined && typeof f.name === 'string') f.label = words(f.name)
  if (f.label !== undefined) f.label = any(f.label)
  if (f.admin?.description) f.admin = { ...f.admin, description: any(f.admin.description) }
  const date = f.admin?.date as { pickerAppearance?: string } | undefined
  if (date?.pickerAppearance === 'dayOnly') f.admin = { ...f.admin, date: { displayFormat: 'd MMM yyyy', ...date } }
  if (f.labels) f.labels = Object.fromEntries(Object.entries(f.labels).map(([k, v]) => [k, any(v)]))
  if (Array.isArray(f.options)) f.options = f.options.map((o) => (o && typeof o === 'object' && 'label' in o ? { ...o, label: any(o.label) } : o))
  if (f.fields) f.fields = f.fields.map(localizeField)
  if (f.tabs) f.tabs = f.tabs.map((t) => ({ ...t, label: any(t.label), ...(t.description ? { description: any(t.description) } : {}), fields: (t.fields ?? []).map(localizeField) }))
  return f as unknown as Field
}

const localizeAdmin = <T extends CollectionConfig['admin'] | GlobalConfig['admin']>(admin: T): T =>
  ({ ...admin, hideAPIURL: true, group: any(admin?.group), ...(admin?.description ? { description: any(admin.description) } : {}) }) as T

const bottomSave = ['/payload/admin/BottomSave#BottomSave']
const withBottomSave = (admin: CollectionConfig['admin']): CollectionConfig['admin'] => ({
  ...admin,
  components: { ...admin?.components, edit: { ...admin?.components?.edit, beforeDocumentControls: bottomSave } },
})

/** A collection with its names, fields and options in every admin language. */
export function localizeCollection(c: CollectionConfig): CollectionConfig {
  const plural = c.labels?.plural ?? words(c.slug.replace(/-(.)/g, (_, x: string) => x.toUpperCase()))
  const singular = c.labels?.singular ?? (typeof plural === 'string' ? plural.replace(/s$/, '') : plural)
  const fields = c.fields.map(localizeField)
  if (typeof c.versions === 'object' && c.versions.drafts) {
    // Merged by Payload into its own status field: only the list column changes.
    fields.push({ name: '_status', type: 'select', label: say('Status'), options: [], admin: { components: { Cell: '/payload/admin/cells#StatusCell' } } })
  }
  // Staff accounts carry the bar as a field, because the account page shows the fields but not `beforeDocumentControls`.
  if (c.auth) fields.push({ name: 'bottomSave', type: 'ui', admin: { disableListColumn: true, components: { Field: bottomSave[0] } } })
  return { ...c, labels: { singular: any(singular), plural: any(plural) } as CollectionConfig['labels'], admin: c.auth ? localizeAdmin(c.admin) : withBottomSave(localizeAdmin(c.admin)), fields }
}

export const localizeGlobal = (g: GlobalConfig): GlobalConfig => ({ ...g, label: any(g.label), admin: { ...localizeAdmin(g.admin), components: { ...g.admin?.components, elements: { ...g.admin?.components?.elements, beforeDocumentControls: bottomSave } } }, fields: g.fields.map(localizeField) })
