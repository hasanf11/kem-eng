/**
 * Client request services shown as cards across the site.
 * `href` is the page of the service once it is live; until then the card
 * opens a WhatsApp message to KEM.
 */
export type ServiceKey = 'checkDesign' | 'tender' | 'report' | 'submittals'

export const requestServices: { key: ServiceKey; code: string; href: string | null; icon: 'upload' | 'file' | 'check' | 'sparkle' }[] = [
  { key: 'checkDesign', code: 'C3', href: null, icon: 'upload' },
  { key: 'tender', code: 'C4', href: null, icon: 'file' },
  { key: 'report', code: 'C5', href: null, icon: 'sparkle' },
  { key: 'submittals', code: 'C6', href: null, icon: 'check' },
]
