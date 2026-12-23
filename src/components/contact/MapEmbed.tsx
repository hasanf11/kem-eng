'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { useSite } from '@/components/providers/SiteProvider'

/** Map loads only after the visitor asks for it, so no third-party cookies are set by default. */
export function MapEmbed() {
  const t = useTranslations('contact.map')
  const site = useSite()
  const [show, setShow] = useState(false)
  const q = encodeURIComponent(site.mapQuery)
  return (
    <div className="card relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
      {show ? (
        <iframe
          title={t('title')}
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          // Google's light map turned dark, with its colours kept: blue roads, green parks, red pin.
          className="h-full w-full [filter:invert(0.9)_hue-rotate(180deg)_saturate(1.5)_contrast(0.95)]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="grid-bg flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal/20 text-teal-bright">
            <Icon name="pin" />
          </span>
          <p className="font-display text-lg font-semibold text-white">
            {site.address.line1}, {site.address.country}
          </p>
          <p className="max-w-xs text-xs text-mist">{t('notice')}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => setShow(true)} className="rounded-full bg-teal px-4 py-2 text-xs font-semibold text-on-teal hover:bg-teal-bright">
              {t('load')}
            </button>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${q}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:border-teal-bright"
            >
              {t('open')}
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
