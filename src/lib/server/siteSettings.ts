import 'server-only'
import { cache } from 'react'
import { site, type SiteDetails } from '@/lib/site'
import { getPayloadClient } from './payload'

const text = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() ? v.trim() : fallback)
const count = (v: unknown, fallback: number) => (typeof v === 'number' && v > 0 ? Math.round(v) : fallback)
const link = (v: unknown, fallback: string) => (typeof v === 'string' && /^https:\/\//.test(v.trim()) ? v.trim() : fallback)

/** Company details from the admin's Site settings, with the built-in values where a field is empty. */
export const getSite = cache(async (): Promise<SiteDetails> => {
  try {
    const payload = await getPayloadClient()
    if (!payload) return site
    const s = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })) as unknown as Record<string, unknown>
    const partners = Array.isArray(s.partners)
      ? (s.partners as { name?: string }[]).map((p) => p.name?.trim()).filter((n): n is string => Boolean(n))
      : []
    return {
      ...site,
      contactPerson: text(s.contactPerson, site.contactPerson),
      email: text(s.email, site.email),
      phone: text(s.phone, site.phone),
      whatsapp: text(s.whatsapp, site.whatsapp),
      address: { line1: text(s.addressLine, site.address.line1), country: text(s.country, site.address.country) },
      secondOffice: {
        address: text(s.office2Address, site.secondOffice.address),
        country: text(s.office2Country, site.secondOffice.country),
        phone: text(s.office2Phone, site.secondOffice.phone),
      },
      mapQuery: text(s.mapQuery, site.mapQuery),
      social: { instagram: link(s.instagram, site.social.instagram), linkedin: link(s.linkedin, site.social.linkedin) },
      yearsExperience: count(s.yearsExperience, site.yearsExperience),
      projectsCount: count(s.projectsCount, site.projectsCount),
      countriesCount: count(s.countriesCount, site.countriesCount),
      partners: partners.length ? partners : site.partners,
    }
  } catch (err) {
    console.error('[site] falling back to built-in details', err)
    return site
  }
})
