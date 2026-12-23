/**
 * Main menu and footer links.
 * A link is listed once its page is live.
 */
export type NavKey = 'home' | 'about' | 'contact' | 'careers' | 'startProjectPage' | 'services' | 'projects' | 'feeCalculator' | 'costCalculator' | 'checkDesign' | 'portal' | 'submittalsApproval' | 'engineeringReport' | 'tenderEvaluation' | 'academy' | 'insights' | 'faq'

export type NavItem = { key: NavKey; href: string }

export const mainNav: NavItem[] = [
  { key: 'home', href: '/' },
  { key: 'services', href: '/services' },
  { key: 'projects', href: '/projects' },
  { key: 'insights', href: '/insights' },
  { key: 'academy', href: '/academy' },
  { key: 'about', href: '/about' },
  { key: 'contact', href: '/contact' },
]

export const footerNav: { group: 'company' | 'services' | 'tools'; items: NavItem[] }[] = [
  { group: 'services', items: [{ key: 'services', href: '/services' }] },
  {
    group: 'tools',
    items: [
      { key: 'feeCalculator', href: '/tools/design-fee-calculator' },
      { key: 'costCalculator', href: '/tools/construction-cost-calculator' },
      { key: 'checkDesign', href: '/tools/check-my-design' },
      { key: 'tenderEvaluation', href: '/tools/tender-evaluation' },
      { key: 'engineeringReport', href: '/tools/independent-engineering-report' },
      { key: 'submittalsApproval', href: '/tools/submittals-approval' },
      { key: 'portal', href: '/portal/login' },
    ],
  },
  {
    group: 'company',
    items: [
      { key: 'home', href: '/' },
      { key: 'projects', href: '/projects' },
      { key: 'insights', href: '/insights' },
      { key: 'academy', href: '/academy' },
      { key: 'faq', href: '/faq' },
      { key: 'about', href: '/about' },
      { key: 'careers', href: '/careers' },
      { key: 'startProjectPage', href: '/start-project' },
      { key: 'contact', href: '/contact' },
    ],
  },
]

/** Legal pages are linked from forms once they are published. */
export const legalPagesLive = true

/** Legal pages listed at the bottom of every page. */
export const legalNav: { key: 'terms' | 'privacy' | 'cookies' | 'disclaimer' | 'uploadTerms'; href: string }[] = [
  { key: 'terms', href: '/legal/terms' },
  { key: 'privacy', href: '/legal/privacy' },
  { key: 'cookies', href: '/legal/cookies' },
  { key: 'disclaimer', href: '/legal/disclaimer' },
  { key: 'uploadTerms', href: '/legal/upload-terms' },
]

/** Project cards link to project pages once those pages are published. */
export const projectLinksLive = true

/** Interactive 3D case studies are linked once published. */
export const liveCaseStudies: readonly string[] = ['tower', 'hospital', 'resort']
export const caseStudyLive = (id: string | null | undefined) => Boolean(id && liveCaseStudies.includes(id))
