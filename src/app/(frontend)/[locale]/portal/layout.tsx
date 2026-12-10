import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function PortalLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-[80dvh] pb-10 pt-28 sm:pt-32">{children}</div>
}
