import { computed, ref, watch } from 'vue'
import { addDays, mergeGroups, subtractGroups } from '../utils/dates.ts'
import { publicHolidays } from '../utils/holidays.ts'
import type { Category } from '../types'
import type { DateGroup } from '../utils/dates'
import type { usePlanner } from './usePlanner'

type Planner = Pick<ReturnType<typeof usePlanner>, 'categories' | 'groups' | 'holidayImports' | 'addCategory' | 'applyGroups' | 'replaceGroups' | 'removeDates' | 'addHolidayImport' | 'excludeHolidayDates'>

function datesInGroups(groups: DateGroup[]) {
  const dates: string[] = []
  for (const group of groups) {
    for (let date: string | null = group.start; date && date <= group.end; date = addDays(date, 1)) dates.push(date)
  }
  return dates
}

export function useHolidayImports(planner: Planner) {
  const { categories, groups, holidayImports, addCategory, applyGroups, replaceGroups, removeDates, addHolidayImport, excludeHolidayDates } = planner
  const showImport = ref(false)
  const year = ref(new Date().getFullYear())
  const recurringGroups = ref<Record<Category, DateGroup[]>>({})
  const holidayError = ref('')
  let request = 0

  watch([year, holidayImports], async () => {
    const current = ++request
    const imports = holidayImports.map(item => ({ ...item, exceptions: [...item.exceptions] }))
    recurringGroups.value = {}
    try {
      const results = await Promise.all(imports.map(async item => ({ item, dates: await publicHolidays(item.country, year.value) })))
      if (current !== request) return
      const next: Record<Category, DateGroup[]> = {}
      for (const { item, dates } of results) {
        const exceptions = item.exceptions.map(date => ({ start: date, end: date }))
        ;(next[item.category] ??= []).push(...subtractGroups(dates, exceptions))
      }
      recurringGroups.value = next
      holidayError.value = ''
    } catch {
      if (current === request) {
        recurringGroups.value = {}
        holidayError.value = 'Unable to calculate recurring holidays for this year.'
      }
    }
  }, { deep: true, immediate: true })

  const calendarGroups = computed(() => Object.fromEntries(categories.map(({ id }) => [id, mergeGroups([...(groups[id] ?? []), ...(recurringGroups.value[id] ?? [])])])))

  function importHolidays(country: string, selected: Category, name: string, recurring: boolean, dates: DateGroup[]) {
    const id = selected === '__new__' ? addCategory(name) : selected
    if (recurring) addHolidayImport(country, id)
    else applyGroups(id, dates)
    showImport.value = false
  }

  function removeMarked(id: Category, removals: DateGroup[]) {
    const recurring = recurringGroups.value[id] ?? []
    const dates = datesInGroups(subtractGroups(recurring, subtractGroups(recurring, removals)))
    excludeHolidayDates(id, dates)
    removeDates(id, removals)
  }

  function saveMarked(id: Category, next: DateGroup[]) {
    const recurring = recurringGroups.value[id] ?? []
    const removed = datesInGroups(subtractGroups(recurring, next))
    const existingKept = subtractGroups(groups[id] ?? [], subtractGroups(groups[id] ?? [], next))
    const explicit = mergeGroups([...existingKept, ...subtractGroups(next, recurring)])
    excludeHolidayDates(id, removed)
    replaceGroups(id, explicit)
  }

  return { showImport, year, holidayError, calendarGroups, importHolidays, removeMarked, saveMarked }
}
