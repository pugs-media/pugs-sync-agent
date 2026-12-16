'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { planTextBackfill } = require('./text-backfill')

test('planTextBackfill: first run starts just before the look-back window and ends at the live cursor', () => {
  const { state, init } = planTextBackfill(undefined, { cursorAtStart: 5000, firstRowidInWindow: () => 1200 })
  assert.equal(init, true)
  assert.deepEqual(state, { cursor: 1199, end: 5000, done: false, shipped: 0 })
})
test('planTextBackfill: existing progress is kept untouched', () => {
  const existing = { cursor: 3000, end: 5000, done: false, shipped: 40 }
  const { state, init } = planTextBackfill(existing, { cursorAtStart: 9000, firstRowidInWindow: () => { throw new Error('must not be called') } })
  assert.equal(init, false)
  assert.equal(state, existing)
})
test('planTextBackfill: fresh install has nothing to catch up', () => {
  const { state } = planTextBackfill(undefined, { cursorAtStart: 0, firstRowidInWindow: () => 10 })
  assert.equal(state.done, true)
})
test('planTextBackfill: no message inside the window means done', () => {
  const { state } = planTextBackfill(undefined, { cursorAtStart: 5000, firstRowidInWindow: () => null })
  assert.equal(state.done, true)
})
test('planTextBackfill: a corrupt saved value is re-planned, not trusted', () => {
  const { init } = planTextBackfill({ cursor: 'x' }, { cursorAtStart: 5000, firstRowidInWindow: () => 100 })
  assert.equal(init, true)
})
