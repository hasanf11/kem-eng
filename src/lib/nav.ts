/**
 * Main menu and footer links.
 * A link is listed once its page is live.
 */
export type NavKey = 'home' | 'about' | 'contact' | 'careers' | 'startProjectPage'

export type NavItem = { key: NavKey; href: string }

export const mainNav: NavItem[] = [
  { key: 'about', href: '/about' },
  { key: 'contact', href: '/contact' },
]

export const footerNav: { group: 'company' | 'services' | 'tools'; items: NavItem[] }[] = [
  {
    group: 'company',
    items: [
      { key: 'home', href: '/' },
      { key: 'about', href: '/about' },
      { key: 'careers', href: '/careers' },
      { key: 'startProjectPage', href: '/start-project' },
      { key: 'contact', href: '/contact' },
    ],
  },
]

/** Legal pages are linked from forms once they are published. */
export const legalPagesLive = false
