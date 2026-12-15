import type { DateGroup } from './dates.ts'
import { groupsFromDates, isDateKey } from './dates.ts'

type HolidayLibrary = typeof import('date-holidays').default
let library: Promise<HolidayLibrary> | undefined

function loadLibrary() {
  return library ??= import('date-holidays').then(module => module.default).catch(error => { library = undefined; throw error })
}

export async function holidayCountries(): Promise<[string, string][]> {
  const Holidays = await loadLibrary()
  return Object.entries(new Holidays().getCountries('en')).sort((a, b) => a[1].localeCompare(b[1]))
}

export async function publicHolidays(country: string, year: number): Promise<DateGroup[]> {
  const Holidays = await loadLibrary()
  const dates = new Holidays(country).getHolidays(year).filter(holiday => holiday.type === 'public')
    .map(holiday => holiday.date.slice(0, 10)).filter(date => isDateKey(date) && Number(date.slice(0, 4)) === year)
  return groupsFromDates(dates)
}
