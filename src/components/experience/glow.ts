import * as THREE from 'three'

/**
 * Soft round light as a white picture with a fading alpha, computed pixel by pixel.
 * A 2D canvas is not used here: some phone browsers add coloured noise to canvas pixels, which showed on the road.
 * cx and cy are measured in pixels from the bottom left corner.
 */
export function glowTexture(width: number, height: number, cx: number, cy: number, radius: number, strength = 1) {
  const data = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / radius
      const i = (y * width + x) * 4
      data[i] = data[i + 1] = data[i + 2] = 255
      data[i + 3] = Math.round(255 * strength * Math.max(0, 1 - d))
    }
  }
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat)
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}
