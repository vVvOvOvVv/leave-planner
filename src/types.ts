import type { DateFormat, DateGroup } from './utils/dates'

export type Category = string
export type CategoryDefinition = { id: Category; label: string }
export type Theme = 'light' | 'dark'
export type FontTone = 'auto' | 'dark' | 'light'
export type HolidayImport = { country: string; category: Category; exceptions: string[] }
export type PlannerData = { categories: CategoryDefinition[]; groups: Record<Category, DateGroup[]>; colors: Record<Category, string>; fontTones: Record<Category, FontTone>; format: DateFormat; theme: Theme; holidayImports: HolidayImport[]; colorIndex: number }

export const defaultCategories: (CategoryDefinition & { color: string })[] = [
  { id: 'company', label: 'Company / school holiday', color: '#397fc1' },
  { id: 'public', label: 'Public / government holiday', color: '#8055b8' },
  { id: 'leave', label: 'Planned leave', color: '#39845d' },
]
export const formats: DateFormat[] = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY/MM/DD']
