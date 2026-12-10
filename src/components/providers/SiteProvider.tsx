'use client'

import { createContext, useContext } from 'react'
import { site, type SiteDetails, whatsappUrl } from '@/lib/site'

const SiteContext = createContext<SiteDetails>(site)

/** Makes the admin-edited company details available to client components. */
export function SiteProvider({ value, children }: { value: SiteDetails; children: React.ReactNode }) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite() {
  return useContext(SiteContext)
}

/** WhatsApp link builder using the current number. */
export function useWhatsapp() {
  const { whatsapp } = useSite()
  return (text?: string) => whatsappUrl(text, whatsapp)
}
