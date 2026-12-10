export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY/MM/DD'
export type DateGroup = { start: string; end: string }

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

export function dateKey(year: number, month: number, day: number): string {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`
}

export function validDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || year < 1 || year > 9999 || month < 1 || month > 12 || day < 1) return false
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export function parseDate(input: string, format: DateFormat): string | null {
  const parts = input.trim().split('/')
  if (parts.length !== 3) return null
  const yearIndex = format === 'YYYY/MM/DD' ? 0 : 2
  if (!/^\d{4}$/.test(parts[yearIndex]!) || parts.some((part, index) => index !== yearIndex && !/^\d{1,2}$/.test(part))) return null
  const nums = parts.map(Number)
  const year = nums[yearIndex]!
  const month = nums[format === 'YYYY/MM/DD' ? 1 : format === 'MM/DD/YYYY' ? 0 : 1]!
  const day = nums[format === 'YYYY/MM/DD' ? 2 : format === 'MM/DD/YYYY' ? 1 : 0]!
  return validDate(year, month, day) ? dateKey(year, month, day) : null
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  return validDate(year!, month!, day!)
}

export function formatDate(key: string, format: DateFormat): string {
  const [year, month, day] = key.split('-')
  if (format === 'YYYY/MM/DD') return `${year}/${month}/${day}`
  return format === 'MM/DD/YYYY' ? `${month}/${day}/${year}` : `${day}/${month}/${year}`
}

export function addDays(key: string, amount: number): string | null {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(0)
  date.setUTCFullYear(year!, month! - 1, day! + amount)
  const resultYear = date.getUTCFullYear()
  return resultYear < 1 || resultYear > 9999 ? null : dateKey(resultYear, date.getUTCMonth() + 1, date.getUTCDate())
}

export function mergeGroups(groups: DateGroup[]): DateGroup[] {
  const sorted = groups.map(group => ({ ...group })).sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end))
  const result: DateGroup[] = []
  for (const group of sorted) {
    const previous = result[result.length - 1]
    if (previous && group.start <= previous.end) previous.end = group.end > previous.end ? group.end : previous.end
    else result.push(group)
  }
  return result
}

export function subtractGroups(groups: DateGroup[], removals: DateGroup[]): DateGroup[] {
  const cuts = mergeGroups(removals)
  const result: DateGroup[] = []
  for (const group of groups) {
    let start: string | null = group.start
    for (const cut of cuts) {
      if (!start || cut.end < start) continue
      if (cut.start > group.end) break
      if (cut.start > start) {
        const end = addDays(cut.start, -1)
        if (end) result.push({ start, end: end < group.end ? end : group.end })
      }
      if (cut.end >= group.end) {
        start = null
        break
      }
      start = addDays(cut.end, 1)
    }
    if (start && start <= group.end) result.push({ start, end: group.end })
  }
  return result
}

export function groupsFromDates(dates: Iterable<string>): DateGroup[] {
  const sorted = [...new Set(dates)].sort()
  const result: DateGroup[] = []
  for (const date of sorted) {
    const previous = result[result.length - 1]
    if (previous && addDays(previous.end, 1) === date) previous.end = date
    else result.push({ start: date, end: date })
  }
  return result
}

export function parseGroups(text: string, format: DateFormat): { groups: DateGroup[]; error: string | null } {
  const groups: DateGroup[] = []
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim()
    if (!line) continue
    const parts = line.split(/\s*-\s*/)
    const start = parts[0] ? parseDate(parts[0], format) : null
    const end = parts.length === 1 ? start : parts[1] ? parseDate(parts[1], format) : null
    if (parts.length > 2 || !start || !end) return { groups: [], error: `Line ${index + 1}: enter a valid date or date range in ${format} format.` }
    if (start > end) return { groups: [], error: `Line ${index + 1}: the range end must not precede its start.` }
    groups.push({ start, end })
  }
  return { groups: mergeGroups(groups), error: null }
}

export function formatGroups(groups: DateGroup[], format: DateFormat): string {
  return groups.map(group => group.start === group.end
    ? formatDate(group.start, format)
    : `${formatDate(group.start, format)} - ${formatDate(group.end, format)}`).join('\n')
}

export function monthWeeks(year: number, month: number): (string | null)[][] {
  const first = new Date(0)
  first.setUTCFullYear(year, month - 1, 1)
  const offset = (first.getUTCDay() + 6) % 7
  const days = new Date(0)
  days.setUTCFullYear(year, month, 0)
  const cells: (string | null)[] = Array(offset).fill(null)
  for (let day = 1; day <= days.getUTCDate(); day++) cells.push(dateKey(year, month, day))
  while (cells.length % 7) cells.push(null)
  const weeks: (string | null)[][] = []
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7))
  return weeks
}
