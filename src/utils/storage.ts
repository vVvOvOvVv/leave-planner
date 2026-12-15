import { isDateKey, mergeGroups } from './dates.ts'
import { defaultCategories, formats } from '../types.ts'
import type { PlannerData } from '../types'

export const storageKey = 'leave-planner-v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function readPlannerData(value: unknown): PlannerData | null {
  if (!isRecord(value) || !isRecord(value.groups) || !isRecord(value.colors) || !formats.includes(value.format as PlannerData['format']) || (value.theme !== 'light' && value.theme !== 'dark')) return null
  if (value.fontTones !== undefined && !isRecord(value.fontTones)) return null
  const definitions = value.categories === undefined ? defaultCategories : value.categories
  if (!Array.isArray(definitions)) return null
  const result: PlannerData = { categories: [], groups: {}, colors: {}, fontTones: {}, format: value.format as PlannerData['format'], theme: value.theme, holidayImports: [], colorIndex: 0 }
  const ids = new Set<string>()
  for (const definition of definitions) {
    if (!isRecord(definition) || typeof definition.id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(definition.id) || Object.prototype.hasOwnProperty.call(Object.prototype, definition.id) || definition.id === 'prototype' || ids.has(definition.id) || typeof definition.label !== 'string' || !definition.label.trim() || definition.label.length > 60) return null
    const id = definition.id
    ids.add(id)
    result.categories.push({ id, label: definition.label })
    const entries = value.groups[id]
    const color = value.colors[id]
    if (!Array.isArray(entries) || typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return null
    result.groups[id] = []
    for (const entry of entries) {
      if (!isRecord(entry) || !isDateKey(entry.start) || !isDateKey(entry.end) || entry.start > entry.end) return null
      result.groups[id].push({ start: entry.start, end: entry.end })
    }
    result.groups[id] = mergeGroups(result.groups[id])
    result.colors[id] = color
    result.fontTones[id] = 'auto'
    if (isRecord(value.fontTones)) {
      const tone = value.fontTones[id]
      if (tone !== 'auto' && tone !== 'dark' && tone !== 'light') return null
      result.fontTones[id] = tone
    }
  }
  if (value.colorIndex !== undefined && (!Number.isSafeInteger(value.colorIndex) || (value.colorIndex as number) < 0)) return null
  result.colorIndex = (value.colorIndex as number | undefined) ?? 0
  if (value.holidayImports !== undefined) {
    if (!Array.isArray(value.holidayImports)) return null
    for (const item of value.holidayImports) {
      if (!isRecord(item) || typeof item.country !== 'string' || !/^[A-Z]{2}$/.test(item.country) || typeof item.category !== 'string' || !ids.has(item.category) || !Array.isArray(item.exceptions) || !item.exceptions.every(isDateKey)) return null
      if (result.holidayImports.some(existing => existing.country === item.country && existing.category === item.category)) return null
      result.holidayImports.push({ country: item.country, category: item.category, exceptions: [...new Set(item.exceptions as string[])] })
    }
  }
  return result
}
