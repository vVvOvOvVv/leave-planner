import test from 'node:test'
import assert from 'node:assert/strict'
import { categoryBackground, contrastTextColor } from '../src/utils/colors.ts'

test('builds cell backgrounds with a distinct equal segment for each category', () => {
  assert.equal(categoryBackground([]), undefined)
  assert.equal(categoryBackground(['#111111']), 'linear-gradient(135deg, color-mix(in srgb, #111111 60%, var(--surface)) 0% 100%)')
  assert.equal(categoryBackground(['#111111', '#222222']), 'linear-gradient(135deg, color-mix(in srgb, #111111 60%, var(--surface)) 0% 50%, color-mix(in srgb, #222222 60%, var(--surface)) 50% 100%)')
  const thirds = categoryBackground(['#111111', '#222222', '#333333'])
  assert.match(thirds, /#111111 60%, var\(--surface\)\) 0% 33\.333/)
  assert.match(thirds, /#333333 60%, var\(--surface\)\) 66\.666.* 100%/)
})

test('chooses legible text without changing the selected color', () => {
  assert.equal(contrastTextColor('#ffffff'), '#000000')
  assert.equal(contrastTextColor('#000000'), '#ffffff')
  assert.equal(contrastTextColor('#8055b8'), '#ffffff')
  assert.equal(contrastTextColor('#ffff00'), '#000000')
  assert.equal(contrastTextColor('#ffffff', 'light'), '#ffffff')
  assert.equal(contrastTextColor('#000000', 'dark'), '#000000')
})
