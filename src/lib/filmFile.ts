/** The full Kama tour of the home page: picks the lightest file this browser plays well and downloads it whole. */

const BASE = '/projects/kama/tour'

const formats = [
  { ext: '.av1.mp4', type: 'video/mp4; codecs="av01.0.05M.10"' },
  { ext: '.hevc.mp4', type: 'video/mp4; codecs="hvc1.1.6.L93.B0"' },
]

let address: Promise<string> | undefined
let download: Promise<string | null> | undefined
let part = 0
const listeners = new Set<(part: number) => void>()

/** Visitors who ask for less motion or less data only download the film when they press play. */
export function savesData() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  return !!saveData || matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function filmAddress() {
  address ??= (async () => {
    const small = matchMedia('(max-width: 767px)').matches
    const base = small ? `${BASE}-small` : BASE
    for (const f of formats) {
      try {
        const info = await navigator.mediaCapabilities.decodingInfo({
          type: 'file',
          video: { contentType: f.type, width: small ? 540 : 720, height: small ? 720 : 960, bitrate: 500_000, framerate: 30 },
        })
        if (info.supported && info.smooth) return base + f.ext
      } catch {
        // this browser cannot answer for this format: try the next one
      }
    }
    return `${base}.mp4`
  })()
  return address
}

/**
 * Downloads the whole film once and keeps it for the visit, so jumping to any part is immediate.
 * Gives null when the download fails; the film then plays from its normal address.
 */
export function downloadFilm(onPart?: (part: number) => void) {
  if (onPart) {
    listeners.add(onPart)
    onPart(part)
  }
  download ??= (async () => {
    try {
      const res = await fetch(await filmAddress())
      if (!res.ok || !res.body) return null
      const total = Number(res.headers.get('content-length')) || 0
      const pieces: BlobPart[] = []
      let got = 0
      const reader = res.body.getReader()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        pieces.push(value)
        got += value.length
        if (total) {
          part = Math.min(1, got / total)
          listeners.forEach((f) => f(part))
        }
      }
      return URL.createObjectURL(new Blob(pieces, { type: 'video/mp4' }))
    } catch {
      return null
    } finally {
      part = 1
      listeners.forEach((f) => f(1))
      listeners.clear()
    }
  })()
  return download
}
