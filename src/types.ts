import type { DateFormat, DateGroup } from './utils/dates'

export type Category = 'company' | 'public' | 'leave'
export type Theme = 'light' | 'dark'
export type FontTone = 'auto' | 'dark' | 'light'
export type PlannerData = { groups: Record<Category, DateGroup[]>; colors: Record<Category, string>; fontTones: Record<Category, FontTone>; format: DateFormat; theme: Theme }

export const categories: { id: Category; label: string; short: string; color: string }[] = [
  { id: 'company', label: 'Company / school holiday', short: 'Company / school', color: '#397fc1' },
  { id: 'public', label: 'Public / government holiday', short: 'Public holiday', color: '#8055b8' },
  { id: 'leave', label: 'Planned leave', short: 'Planned leave', color: '#39845d' },
]
export const formats: DateFormat[] = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY/MM/DD']
