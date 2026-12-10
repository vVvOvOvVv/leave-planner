import test from 'node:test'
import assert from 'node:assert/strict'
import { addDays, formatGroups, groupsFromDates, mergeGroups, monthWeeks, parseDate, parseGroups, subtractGroups } from '../src/utils/dates.ts'

test('parses configured formats and rejects invalid or short years', () => {
  assert.equal(parseDate('29/2/2024', 'DD/MM/YYYY'), '2024-02-29')
  assert.equal(parseDate('2/29/2024', 'MM/DD/YYYY'), '2024-02-29')
  assert.equal(parseDate('2024/2/29', 'YYYY/MM/DD'), '2024-02-29')
  assert.equal(parseDate('29/2/2025', 'DD/MM/YYYY'), null)
  assert.equal(parseDate('1/1/26', 'DD/MM/YYYY'), null)
  assert.equal(parseDate('31/4/2026', 'DD/MM/YYYY'), null)
})

test('validates ranges atomically and round-trips formatted groups', () => {
  const parsed = parseGroups('30/12/2026 - 02/01/2027\n05/01/2027', 'DD/MM/YYYY')
  assert.equal(parsed.error, null)
  assert.equal(formatGroups(parsed.groups, 'YYYY/MM/DD'), '2026/12/30 - 2027/01/02\n2027/01/05')
  assert.match(parseGroups('01/01/2026\n03/01/2026 - 02/01/2026', 'DD/MM/YYYY').error, /Line 2/)
  assert.deepEqual(parseGroups('01/01/2026\nnot a date', 'DD/MM/YYYY').groups, [])
})

test('merges overlapping groups but preserves adjacent group boundaries', () => {
  assert.deepEqual(mergeGroups([
    { start: '2026-01-03', end: '2026-01-05' },
    { start: '2026-01-01', end: '2026-01-03' },
    { start: '2026-01-06', end: '2026-01-06' },
  ]), [
    { start: '2026-01-01', end: '2026-01-05' },
    { start: '2026-01-06', end: '2026-01-06' },
  ])
  assert.deepEqual(groupsFromDates(['2026-01-03', '2026-01-01', '2026-01-02', '2026-01-05']), [
    { start: '2026-01-01', end: '2026-01-03' },
    { start: '2026-01-05', end: '2026-01-05' },
  ])
})

test('subtracts selected dates from groups while preserving unselected parts', () => {
  assert.deepEqual(subtractGroups([
    { start: '2026-01-01', end: '2026-01-10' },
    { start: '2026-02-01', end: '2026-02-03' },
  ], [
    { start: '2026-01-03', end: '2026-01-04' },
    { start: '2026-01-07', end: '2026-01-12' },
  ]), [
    { start: '2026-01-01', end: '2026-01-02' },
    { start: '2026-01-05', end: '2026-01-06' },
    { start: '2026-02-01', end: '2026-02-03' },
  ])
})

test('calendar handles leap years and year boundaries', () => {
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
  assert.equal(addDays('2028-12-31', 1), '2029-01-01')
  assert.equal(addDays('9999-12-31', 1), null)
  assert.equal(monthWeeks(2028, 2).flat().filter(Boolean).length, 29)
  assert.equal(monthWeeks(2027, 1)[0][4], '2027-01-01')
  assert.equal(monthWeeks(1, 1)[0][0], '0001-01-01')
})
