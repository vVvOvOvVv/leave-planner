import type { FontTone } from '../types'

export function categoryBackground(colors: string[], highlightedIndex = -1): string | undefined {
  if (!colors.length) return undefined
  const stops = colors.map((color, index) => {
    const start = index * 100 / colors.length
    const end = (index + 1) * 100 / colors.length
    const fill = index === highlightedIndex
      ? `color-mix(in srgb, ${color} 85%, var(--surface))`
      : `color-mix(in srgb, ${color} 60%, var(--surface))`
    return `${fill} ${start}% ${end}%`
  })
  return `linear-gradient(135deg, ${stops.join(', ')})`
}

export function gradientSegmentIndex(x: number, y: number, width: number, height: number, count: number): number {
  if (count < 1 || width <= 0 || height <= 0) return -1
  const radians = 135 * Math.PI / 180
  const directionX = Math.sin(radians)
  const directionY = -Math.cos(radians)
  const gradientLength = Math.abs(directionX) * width + Math.abs(directionY) * height
  const projection = (x - width / 2) * directionX + (y - height / 2) * directionY
  const position = Math.max(0, Math.min(1, 0.5 + projection / gradientLength))
  return Math.min(count - 1, Math.floor(position * count))
}

export function contrastTextColor(hex: string, tone: FontTone = 'auto'): '#000000' | '#ffffff' {
  if (tone === 'dark') return '#000000'
  if (tone === 'light') return '#ffffff'
  const components = [1, 3, 5].map(index => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * components[0]! + 0.7152 * components[1]! + 0.0722 * components[2]!
  return luminance > 0.179 ? '#000000' : '#ffffff'
}
