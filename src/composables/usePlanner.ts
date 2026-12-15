import { reactive, ref, watch } from 'vue'
import { mergeGroups, subtractGroups } from '../utils/dates.ts'
import type { DateGroup } from '../utils/dates'
import { readPlannerData, storageKey } from '../utils/storage.ts'
import { defaultCategories } from '../types.ts'
import type { Category, PlannerData, Theme } from '../types'

export function usePlanner() {
  const storageError = ref('')
  let storageBlocked = false

  function loadData(): PlannerData | null {
    let stored: string | null
    try {
      stored = localStorage.getItem(storageKey)
    } catch {
      storageBlocked = true
      storageError.value = 'Unable to access browser storage. Your changes cannot be saved.'
      return null
    }
    if (!stored) return null
    let parsed: unknown
    try { parsed = JSON.parse(stored) } catch { parsed = null }
    const data = readPlannerData(parsed)
    if (!data) {
      storageBlocked = true
      storageError.value = 'Saved planner data is invalid. It has not been overwritten; saving is disabled to protect it.'
    }
    return data
  }

  const saved = loadData()
  const categories = reactive<PlannerData['categories']>(saved?.categories ?? defaultCategories.map(({ id, label }) => ({ id, label })))
  const groups = reactive<PlannerData['groups']>(saved?.groups ?? { company: [], public: [], leave: [] })
  const colors = reactive<PlannerData['colors']>(saved?.colors ?? Object.fromEntries(defaultCategories.map(({ id, color }) => [id, color])))
  const fontTones = reactive<PlannerData['fontTones']>(saved?.fontTones ?? { company: 'auto', public: 'auto', leave: 'auto' })
  const format = ref<PlannerData['format']>(saved?.format ?? 'DD/MM/YYYY')
  const systemTheme: Theme = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
  const theme = ref<Theme>(saved?.theme ?? systemTheme)
  const holidayImports = reactive<PlannerData['holidayImports']>(saved?.holidayImports ?? [])
  const colorIndex = ref(saved?.colorIndex ?? 0)

  function persist() {
    if (storageBlocked) return
    try {
      localStorage.setItem(storageKey, JSON.stringify({ categories, groups, colors, fontTones, holidayImports, colorIndex: colorIndex.value, format: format.value, theme: theme.value }))
      storageError.value = ''
    } catch {
      storageError.value = 'Unable to save in this browser. Your changes may be lost when you leave this page.'
    }
  }

  function replaceGroups(id: Category, next: DateGroup[]) {
    groups[id] = mergeGroups(next)
  }

  function applyGroups(id: Category, additions: DateGroup[]) {
    replaceGroups(id, [...groups[id], ...additions])
  }

  function removeDates(id: Category, removals: DateGroup[]) {
    replaceGroups(id, subtractGroups(groups[id], removals))
  }

  function removeGroup(id: Category, group: DateGroup) {
    replaceGroups(id, groups[id].filter(item => item.start !== group.start || item.end !== group.end))
  }

  function addCategory(label: string) {
    let id = `tag-${Date.now()}`
    let suffix = 1
    while (categories.some(category => category.id === id)) id = `tag-${Date.now()}-${suffix++}`
    groups[id] = []
    const palette = [...new Set(categories.map(category => colors[category.id]).filter((color): color is string => !!color))]
    colors[id] = palette[colorIndex.value % palette.length] ?? defaultCategories[0]!.color
    colorIndex.value++
    fontTones[id] = 'auto'
    categories.push({ id, label })
    return id
  }

  function renameCategory(id: Category, label: string) {
    const category = categories.find(item => item.id === id)
    if (category) category.label = label
  }

  function removeCategory(id: Category) {
    const index = categories.findIndex(category => category.id === id)
    if (index < 0) return
    for (let i = holidayImports.length - 1; i >= 0; i--) if (holidayImports[i]!.category === id) holidayImports.splice(i, 1)
    categories.splice(index, 1)
    delete groups[id]
    delete colors[id]
    delete fontTones[id]
  }

  function addHolidayImport(country: string, category: Category) {
    if (!holidayImports.some(item => item.country === country && item.category === category)) holidayImports.push({ country, category, exceptions: [] })
  }

  function removeHolidayImport(country: string, category: Category) {
    const index = holidayImports.findIndex(item => item.country === country && item.category === category)
    if (index >= 0) holidayImports.splice(index, 1)
  }

  function excludeHolidayDates(id: Category, dates: string[]) {
    for (const item of holidayImports.filter(entry => entry.category === id)) item.exceptions = [...new Set([...item.exceptions, ...dates])]
  }

  watch([categories, groups, colors, fontTones, holidayImports, colorIndex, format, theme], persist, { deep: true, flush: 'sync' })
  watch(theme, value => { document.documentElement.dataset.theme = value }, { immediate: true })
  return { categories, groups, colors, fontTones, format, theme, storageError, holidayImports, replaceGroups, applyGroups, removeDates, removeGroup, addCategory, renameCategory, removeCategory, addHolidayImport, removeHolidayImport, excludeHolidayDates }
}
