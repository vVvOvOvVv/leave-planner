import test from 'node:test'
import assert from 'node:assert/strict'
import { holidayCountries, publicHolidays } from '../src/utils/holidays.ts'
import { readPlannerData } from '../src/utils/storage.ts'
import { usePlanner } from '../src/composables/usePlanner.ts'
import { useHolidayImports } from '../src/composables/useHolidayImports.ts'
import { effectScope, nextTick } from 'vue'

test('public holiday rules recalculate movable holidays and omit non-public entries', async () => {
  assert.ok((await holidayCountries()).some(([code]) => code === 'GB'))
  const first = await publicHolidays('GB', 2025)
  const second = await publicHolidays('GB', 2026)
  assert.ok(first.some(group => group.start === '2025-04-18'))
  assert.ok(second.some(group => group.start === '2026-04-03'))
  assert.equal(new Set(first.map(group => group.start)).size, first.length)
  assert.ok((await publicHolidays('SG', 2026)).some(group => group.start === '2026-05-31' && group.end === '2026-06-01'))
})

test('removing a day from a consecutive recurring holiday preserves the other day', async () => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {} }
  globalThis.document = { documentElement: { dataset: {} } }
  const scope = effectScope()
  try {
    const { planner, imports } = scope.run(() => {
      const planner = usePlanner()
      return { planner, imports: useHolidayImports(planner) }
    })
    imports.year.value = 2026
    planner.addHolidayImport('SG', 'public')
    await nextTick()
    for (let tries = 0; tries < 100 && !imports.calendarGroups.value.public.some(group => group.start === '2026-05-31'); tries++) {
      await new Promise(resolve => setTimeout(resolve, 20))
    }
    assert.ok(imports.calendarGroups.value.public.some(group => group.start === '2026-05-31' && group.end === '2026-06-01'))
    imports.removeMarked('public', [{ start: '2026-06-01', end: '2026-06-01' }])
    await nextTick()
    for (let tries = 0; tries < 100 && !imports.calendarGroups.value.public.some(group => group.start === '2026-05-31'); tries++) {
      await new Promise(resolve => setTimeout(resolve, 20))
    }
    assert.ok(planner.holidayImports[0].exceptions.includes('2026-06-01'))
    assert.ok(imports.calendarGroups.value.public.some(group => group.start === '2026-05-31' && group.end === '2026-05-31'))
    assert.ok(!imports.calendarGroups.value.public.some(group => group.start <= '2026-06-01' && group.end >= '2026-06-01'))
  } finally {
    scope.stop()
    delete globalThis.localStorage
    delete globalThis.document
  }
})

test('recurring imports and color cycling persist and preserve explicit dates', () => {
  let saved
  globalThis.localStorage = { getItem: () => null, setItem: (_key, value) => { saved = JSON.parse(value) } }
  globalThis.document = { documentElement: { dataset: {} } }
  try {
    const planner = usePlanner()
    const ids = ['A', 'B', 'C', 'D'].map(name => planner.addCategory(name))
    assert.deepEqual(ids.map(id => planner.colors[id]), ['#397fc1', '#8055b8', '#39845d', '#397fc1'])
    planner.applyGroups(ids[0], [{ start: '2026-01-01', end: '2026-01-01' }])
    planner.addHolidayImport('GB', ids[0])
    planner.addHolidayImport('GB', ids[0])
    planner.addHolidayImport('US', ids[0])
    planner.excludeHolidayDates(ids[0], ['2026-04-03'])
    assert.equal(planner.holidayImports.length, 2)
    assert.ok(readPlannerData(saved))
    assert.deepEqual(readPlannerData(saved).holidayImports[0].exceptions, ['2026-04-03'])
    planner.removeHolidayImport('GB', ids[0])
    assert.equal(planner.holidayImports.length, 1)
    assert.equal(planner.groups[ids[0]].length, 1)
    planner.removeCategory(ids[0])
    assert.equal(planner.holidayImports.length, 0)
    assert.ok(readPlannerData(saved))
    assert.equal(readPlannerData({ ...saved, holidayImports: [{ country: 'GB', category: 'missing', exceptions: [] }] }), null)
  } finally {
    delete globalThis.localStorage
    delete globalThis.document
  }
})

test('new categories rotate through default colors after removal, customization, and reload', () => {
  let saved
  globalThis.localStorage = { getItem: () => saved ?? null, setItem: (_key, value) => { saved = value } }
  globalThis.document = { documentElement: { dataset: {} } }
  const scope = effectScope()
  try {
    scope.run(() => {
      const planner = usePlanner()
      for (const { id } of [...planner.categories]) planner.removeCategory(id)
      const first = planner.addCategory('First')
      planner.colors[first] = '#123456'
      const second = planner.addCategory('Second')
      assert.equal(planner.colors[first], '#123456')
      assert.equal(planner.colors[second], '#8055b8')

      const reloaded = usePlanner()
      const third = reloaded.addCategory('Third')
      const fourth = reloaded.addCategory('Fourth')
      assert.equal(reloaded.colors[third], '#39845d')
      assert.equal(reloaded.colors[fourth], '#397fc1')
    })
  } finally {
    scope.stop()
    delete globalThis.localStorage
    delete globalThis.document
  }
})

test('date list includes recurring holidays and saves exclusions without materializing recurrence', async () => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {} }
  globalThis.document = { documentElement: { dataset: {} } }
  const scope = effectScope()
  try {
    const { planner, imports } = scope.run(() => {
      const planner = usePlanner()
      return { planner, imports: useHolidayImports(planner) }
    })
    imports.year.value = 2026
    planner.addHolidayImport('GB', 'public')
    await nextTick()
    for (let tries = 0; tries < 100 && !imports.calendarGroups.value.public.some(group => group.start === '2026-04-03'); tries++) {
      await new Promise(resolve => setTimeout(resolve, 20))
    }
    const displayed = imports.calendarGroups.value.public
    assert.ok(displayed.some(group => group.start === '2026-04-03'))
    imports.saveMarked('public', displayed.filter(group => group.start !== '2026-04-03'))
    assert.ok(planner.holidayImports[0].exceptions.includes('2026-04-03'))
    assert.deepEqual(planner.groups.public, [])
    planner.removeHolidayImport('GB', 'public')
    await nextTick()
    assert.deepEqual(imports.calendarGroups.value.public, [])
  } finally {
    scope.stop()
    delete globalThis.localStorage
    delete globalThis.document
  }
})
