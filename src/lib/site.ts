/**
 * Company facts used across the site.
 * Values marked SAMPLE must be confirmed by KEM before go-live.
 */
export const site = {
  name: 'KEM Engineering',
  shortName: 'KEM',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://kem-eng.com',
  yearsExperience: 19,
  projectsCount: 85,
  disciplinesCount: 8,
  systemsCount: 49,
  contactPerson: 'Mr. Wael Kassir',
  // SAMPLE: replace with KEM's confirmed details.
  email: 'info@kem-eng.com',
  phone: '+961 1 000 000',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '9611000000',
  address: {
    line1: 'Beirut',
    country: 'Lebanon',
  },
  mapQuery: 'Beirut, Lebanon',
  regions: ['Lebanon', 'Africa', 'Gulf'],
  standards: ['ASHRAE', 'NFPA', 'BS / BS EN', 'IEC', 'FIDIC', 'BIM'],
  partners: ['Siemens', 'Eaton', 'Ekinex'],
  social: {
    instagram: 'https://www.instagram.com/',
    linkedin: 'https://www.linkedin.com/',
  },
} as const satisfies SiteDetails

/** Company details the admin can edit in Site settings; every page reads them through getSite or useSite. */
export type SiteDetails = {
  name: string
  shortName: string
  url: string
  yearsExperience: number
  projectsCount: number
  disciplinesCount: number
  systemsCount: number
  contactPerson: string
  email: string
  phone: string
  whatsapp: string
  address: { line1: string; country: string }
  mapQuery: string
  regions: readonly string[]
  standards: readonly string[]
  partners: readonly string[]
  social: { instagram: string; linkedin: string }
}

/** WhatsApp chat link, optionally with a first message. */
export function whatsappUrl(text?: string, whatsapp: string = site.whatsapp) {
  const number = whatsapp.replace(/[^0-9]/g, '')
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
