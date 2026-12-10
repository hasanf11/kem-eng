'use client'

import { useEffect, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { buttonClass } from '@/components/ui/Button'
import { OPEN_EVENT } from './Assistant'

/** Opens the assistant panel. Hidden when the assistant is switched off. */
export function AskAssistantButton({ label, className }: { label: string; className?: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const check = () => setOn(document.documentElement.dataset.assistant === 'on')
    check()
    const obs = new MutationObserver(check)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-assistant'] })
    return () => obs.disconnect()
  }, [])
  if (!on) return null
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className={buttonClass('outline', className)}>
      <Icon name="sparkle" className="h-4 w-4" />
      {label}
    </button>
  )
}
