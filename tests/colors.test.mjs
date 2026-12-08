import test from 'node:test'
import assert from 'node:assert/strict'
import { contrastTextColor } from '../src/utils/colors.ts'

test('chooses legible text without changing the selected color', () => {
  assert.equal(contrastTextColor('#ffffff'), '#000000')
  assert.equal(contrastTextColor('#000000'), '#ffffff')
  assert.equal(contrastTextColor('#8055b8'), '#ffffff')
  assert.equal(contrastTextColor('#ffff00'), '#000000')
  assert.equal(contrastTextColor('#ffffff', 'light'), '#ffffff')
  assert.equal(contrastTextColor('#000000', 'dark'), '#000000')
})
