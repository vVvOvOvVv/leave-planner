import { reactive, ref, watch } from 'vue'
import { mergeGroups } from '../utils/dates'
import type { DateGroup } from '../utils/dates'
import { readPlannerData, storageKey } from '../utils/storage'
import { categories } from '../types'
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
  const groups = reactive<PlannerData['groups']>(saved?.groups ?? { company: [], public: [], leave: [] })
  const colors = reactive<PlannerData['colors']>(saved?.colors ?? { company: categories[0]!.color, public: categories[1]!.color, leave: categories[2]!.color })
  const fontTones = reactive<PlannerData['fontTones']>(saved?.fontTones ?? { company: 'auto', public: 'auto', leave: 'auto' })
  const format = ref<PlannerData['format']>(saved?.format ?? 'DD/MM/YYYY')
  const theme = ref<Theme>(saved?.theme ?? 'light')

  function persist() {
    if (storageBlocked) return
    try {
      localStorage.setItem(storageKey, JSON.stringify({ groups, colors, fontTones, format: format.value, theme: theme.value }))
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

  function removeGroup(id: Category, group: DateGroup) {
    replaceGroups(id, groups[id].filter(item => item.start !== group.start || item.end !== group.end))
  }

  watch([groups, colors, fontTones, format, theme], persist, { deep: true, flush: 'sync' })
  watch(theme, value => { document.documentElement.dataset.theme = value }, { immediate: true })
  return { groups, colors, fontTones, format, theme, storageError, replaceGroups, applyGroups, removeGroup }
}
