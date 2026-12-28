/**
 * Company facts used across the site. The admin's Site settings override them.
 */
export const site = {
  name: 'KEM Engineering',
  shortName: 'KEM',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://kem-eng.com',
  yearsExperience: 18,
  projectsCount: 32,
  countriesCount: 8,
  founded: 2018,
  disciplinesCount: 8,
  systemsCount: 49,
  contactPerson: 'Eng. Wael Kassir',
  email: 'info@kem-eng.com',
  phone: '+961 3 814 078',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '9613814078',
  address: {
    line1: 'Bir Hasan, Beirut',
    country: 'Lebanon',
  },
  /** The second office, shown beside the head office. */
  secondOffice: {
    address: 'The Urban, Osu, Accra',
    country: 'Ghana',
    phone: '+233 55 990 4770',
  },
  mapQuery: 'Bir Hasan, Beirut, Lebanon',
  regions: ['Lebanon', 'Africa', 'Gulf'],
  standards: ['ASHRAE', 'NFPA', 'BS / BS EN', 'IEC', 'FIDIC', 'BIM'],
  partners: ['Siemens', 'Schneider Electric', 'Eaton', 'Ekinex'],
  social: {
    instagram: 'https://www.instagram.com/kassirwael/',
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
  countriesCount: number
  founded: number
  disciplinesCount: number
  systemsCount: number
  contactPerson: string
  email: string
  phone: string
  whatsapp: string
  address: { line1: string; country: string }
  secondOffice: { address: string; country: string; phone: string }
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

/** Address behind the designer's name in the footer. */
export const creditUrl = 'https://www.instagram.com/shabaka.lb/'
