import { isDateKey, mergeGroups } from './dates'
import { formats } from '../types'
import type { PlannerData } from '../types'

export const storageKey = 'leave-planner-v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function readPlannerData(value: unknown): PlannerData | null {
  if (!isRecord(value) || !isRecord(value.groups) || !isRecord(value.colors) || !formats.includes(value.format as PlannerData['format']) || (value.theme !== 'light' && value.theme !== 'dark')) return null
  if (value.fontTones !== undefined && !isRecord(value.fontTones)) return null
  const result: PlannerData = { groups: { company: [], public: [], leave: [] }, colors: { company: '', public: '', leave: '' }, fontTones: { company: 'auto', public: 'auto', leave: 'auto' }, format: value.format as PlannerData['format'], theme: value.theme }
  for (const id of ['company', 'public', 'leave'] as const) {
    const entries = value.groups[id]
    const color = value.colors[id]
    if (!Array.isArray(entries) || typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return null
    for (const entry of entries) {
      if (!isRecord(entry) || !isDateKey(entry.start) || !isDateKey(entry.end) || entry.start > entry.end) return null
      result.groups[id].push({ start: entry.start, end: entry.end })
    }
    result.groups[id] = mergeGroups(result.groups[id])
    result.colors[id] = color
    if (isRecord(value.fontTones)) {
      const tone = value.fontTones[id]
      if (tone !== 'auto' && tone !== 'dark' && tone !== 'light') return null
      result.fontTones[id] = tone
    }
  }
  return result
}
