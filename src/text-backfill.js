/**
 * Pugs Sync Agent — one-time catch-up plan for messages the scanner skipped
 * while it required a non-empty message.text column (pure, no I/O).
 *
 * state.text_backfill = { cursor, end, done, shipped }:
 *   cursor  last ROWID already re-checked
 *   end     the live cursor on the first run of the fixed scanner; rows above
 *           it are read by the live query, which now decodes attributedBody
 *   done    true once cursor reached end
 */

'use strict'

/**
 * @param {object|undefined} existing  state.text_backfill from state.json
 * @param {object} opts
 * @param {number} opts.cursorAtStart            live cursor before this run
 * @param {() => number|null} opts.firstRowidInWindow  first ROWID inside the look-back window
 * @returns {{ state: object, init: boolean }}
 */
function planTextBackfill(existing, { cursorAtStart, firstRowidInWindow }) {
  if (existing && Number.isInteger(existing.cursor) && Number.isInteger(existing.end)) {
    return { state: existing, init: false }
  }
  // Fresh install (no live cursor yet): nothing was ever skipped.
  if (!cursorAtStart) return { state: { cursor: 0, end: 0, done: true, shipped: 0 }, init: true }
  const first = firstRowidInWindow()
  const cursor = first ? Math.max(0, first - 1) : cursorAtStart
  return { state: { cursor, end: cursorAtStart, done: cursor >= cursorAtStart, shipped: 0 }, init: true }
}

module.exports = { planTextBackfill }
