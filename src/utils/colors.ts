import type { FontTone } from '../types'

export function categoryBackground(colors: string[]): string | undefined {
  if (!colors.length) return undefined
  const stops = colors.map((color, index) => {
    const start = index * 100 / colors.length
    const end = (index + 1) * 100 / colors.length
    return `color-mix(in srgb, ${color} 60%, var(--surface)) ${start}% ${end}%`
  })
  return `linear-gradient(135deg, ${stops.join(', ')})`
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
