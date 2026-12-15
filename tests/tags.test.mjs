import test from 'node:test'
import assert from 'node:assert/strict'
import { reactive } from 'vue'
import { readPlannerData } from '../src/utils/storage.ts'
import { usePlanner } from '../src/composables/usePlanner.ts'
import { useDateDrafts } from '../src/composables/useDateDrafts.ts'

const legacy = {
  groups: { company: [{ start: '2026-01-01', end: '2026-01-02' }], public: [], leave: [] },
  colors: { company: '#397fc1', public: '#8055b8', leave: '#39845d' },
  format: 'DD/MM/YYYY',
  theme: 'light',
}

test('migrates existing data and rejects invalid tag definitions', () => {
  const data = readPlannerData(legacy)
  assert.deepEqual(data.categories.map(category => category.id), ['company', 'public', 'leave'])
  assert.deepEqual(data.groups.company, legacy.groups.company)
  assert.equal(data.fontTones.company, 'auto')
  assert.equal(readPlannerData({ ...legacy, categories: [{ id: '__proto__', label: 'Bad' }] }), null)
  assert.equal(readPlannerData({ ...legacy, categories: [{ id: 'company', label: 'One' }, { id: 'company', label: 'Two' }] }), null)
  assert.deepEqual(readPlannerData({ ...legacy, categories: [] }).categories, [])
})

test('uses the system theme when there is no saved planner data', () => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {} }
  globalThis.document = { documentElement: { dataset: {} } }
  globalThis.window = { matchMedia: () => ({ matches: true }) }
  try {
    const planner = usePlanner()
    assert.equal(planner.theme.value, 'dark')
    assert.equal(document.documentElement.dataset.theme, 'dark')
  } finally {
    delete globalThis.localStorage
    delete globalThis.document
    delete globalThis.window
  }
})

test('adding, renaming and removing tags persists valid data without losing other dates', () => {
  const writes = []
  globalThis.localStorage = {
    getItem: () => JSON.stringify(legacy),
    setItem: (_key, value) => writes.push(JSON.parse(value)),
  }
  globalThis.document = { documentElement: { dataset: {} } }
  globalThis.window = { matchMedia: () => ({ matches: true }) }
  try {
    const planner = usePlanner()
    assert.equal(planner.theme.value, 'light')
    planner.addCategory('Travel')
    const id = planner.categories.at(-1).id
    planner.applyGroups(id, [{ start: '2026-01-03', end: '2026-01-03' }])
    planner.renameCategory(id, 'Trip')
    assert.equal(planner.categories.at(-1).label, 'Trip')
    planner.removeCategory(id)
    planner.removeCategory('public')
    assert.deepEqual(planner.groups.company, legacy.groups.company)
    assert.ok(writes.every(write => readPlannerData(write)))
    assert.equal(readPlannerData(writes.at(-1)).categories.some(category => category.id === id), false)
  } finally {
    delete globalThis.localStorage
    delete globalThis.document
    delete globalThis.window
  }
})

test('drafts follow new and removed tags while preserving conflict detection', () => {
  const props = reactive({ categories: [{ id: 'a', label: 'A' }], groups: { a: [] }, format: 'DD/MM/YYYY' })
  const { drafts, draftChanged } = useDateDrafts(props, () => {})
  props.groups.b = []
  props.categories.push({ id: 'b', label: 'B' })
  assert.equal(drafts.b.text, '')
  draftChanged('b', { target: { value: '01/01/2026' } })
  props.groups.b = [{ start: '2026-01-02', end: '2026-01-02' }]
  assert.equal(drafts.b.conflict, true)
  props.categories.splice(1, 1)
  assert.equal(drafts.b, undefined)
})

test('drafts tolerate a new category before its computed groups arrive', () => {
  const props = reactive({ categories: [{ id: 'a', label: 'A' }], groups: { a: [] }, format: 'DD/MM/YYYY' })
  const { drafts } = useDateDrafts(props, () => {})
  props.categories.push({ id: 'b', label: 'B' })
  assert.equal(drafts.b.text, '')
  props.groups.b = [{ start: '2026-01-01', end: '2026-01-01' }]
  assert.equal(drafts.b.text, '01/01/2026')
})
