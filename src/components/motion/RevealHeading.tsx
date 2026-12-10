'use client'

import BlurText from '@/components/reactbits/BlurText'

/**
 * Section heading whose words come into focus as it scrolls into view.
 * Animates whole words, so Arabic letters stay joined; the full text is
 * also in the heading for screen readers and search engines.
 */
export function RevealHeading({ text, as = 'h2', className }: { text: string; as?: 'h2' | 'h3'; className?: string }) {
  return <BlurText as={as} text={text} animateBy="words" direction="bottom" delay={70} distance={18} blur={8} className={className} />
}
