/**
 * Main menu and footer links.
 * A link is listed once its page is live.
 */
export type NavKey = 'home' | 'contact' | 'about'

export type NavItem = { key: NavKey; href: string }

export const mainNav: NavItem[] = [{ key: 'home', href: '/' }]

export const footerNav: { group: 'company' | 'services' | 'tools'; items: NavItem[] }[] = [
  { group: 'company', items: [{ key: 'home', href: '/' }] },
]
