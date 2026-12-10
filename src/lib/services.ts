/**
 * Client request services shown as cards across the site.
 * `href` is the page of the service once it is live; until then the card
 * opens a WhatsApp message to KEM.
 */
import type { ServiceFormKey } from './forms/serviceForms'

export type ServiceKey = 'checkDesign' | 'tender' | 'report' | 'submittals'

export const requestServices: { key: ServiceKey; form: ServiceFormKey; code: string; href: string | null; icon: 'upload' | 'file' | 'check' | 'sparkle' }[] = [
  { key: 'checkDesign', form: 'check-design', code: 'C3', href: '/tools/check-my-design', icon: 'upload' },
  { key: 'tender', form: 'tender', code: 'C4', href: '/tools/tender-evaluation', icon: 'file' },
  { key: 'report', form: 'report', code: 'C5', href: '/tools/independent-engineering-report', icon: 'sparkle' },
  { key: 'submittals', form: 'submittals', code: 'C6', href: '/tools/submittals-approval', icon: 'check' },
]

/** A service request form accepts submissions once its page is live. */
export function serviceFormLive(form: string) {
  return requestServices.some((s) => s.form === form && s.href)
}
