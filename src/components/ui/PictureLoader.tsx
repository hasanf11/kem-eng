'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { LoadingScreen } from './LoadingScreen'

/** On a slow connection the page opens after this long; the remaining pictures keep loading. */
const MAX_WAIT_MS = 8000

/** Loading screen for pages with pictures: it stays until every picture shown on the page has loaded. */
export function PictureLoader() {
  const t = useTranslations('common')
  const [pct, setPct] = useState(0)
  const [state, setState] = useState<'loading' | 'finished' | 'gone'>('loading')

  useEffect(() => {
    let live = true
    let removal = 0
    const root = document.documentElement
    root.style.overflow = 'hidden'
    const finish = () => {
      if (!live || removal) return
      root.style.overflow = ''
      setPct(100)
      setState('finished')
      removal = window.setTimeout(() => setState('gone'), 800)
    }
    const limit = window.setTimeout(finish, MAX_WAIT_MS)

    const main = document.querySelector('main') ?? document.body
    // Pictures of the layout for the other screen size are hidden and stay unloaded.
    const pictures = [...main.querySelectorAll('img')].filter((img) => img.getClientRects().length > 0)
    const posters = [...main.querySelectorAll('video')].flatMap((v) => {
      if (!v.poster) return []
      const img = new Image()
      img.src = v.poster
      return [img]
    })
    const all = [...pictures, ...posters]
    let ready = 0
    Promise.all(
      all.map((img) => {
        img.loading = 'eager'
        // A picture that fails to load must not hold the page.
        return img
          .decode()
          .catch(() => {})
          .then(() => {
            ready += 1
            if (live && !removal) setPct(Math.round((ready / all.length) * 100))
          })
      }),
    ).then(finish)

    return () => {
      live = false
      window.clearTimeout(limit)
      window.clearTimeout(removal)
      root.style.overflow = ''
    }
  }, [])

  if (state === 'gone') return null
  return (
    <>
      <noscript>
        <style>{'.picture-loader{display:none!important}'}</style>
      </noscript>
      <LoadingScreen pct={pct} text={t('loadingPictures')} finished={state === 'finished'} className="picture-loader" />
    </>
  )
}
