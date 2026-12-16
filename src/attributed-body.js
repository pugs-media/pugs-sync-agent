/**
 * Pugs Sync Agent — attributedBody decoder (pure, no I/O).
 *
 * Newer macOS stores a message's words in message.attributedBody (an
 * NSAttributedString typedstream blob) and leaves message.text NULL. The
 * scanner used to require a non-empty text column, so every such message was
 * skipped before it left the Mac: whole sides of a thread went missing from
 * pugs-sales while the scanner reported healthy (found 2026-12-16: Connor's
 * same-day texts were absent while other rows from the same minutes arrived).
 *
 * Layout around the string: ... "NSString" 01 94 84 01 2B <len> <utf8 bytes> ...
 * <len> is one byte when < 0x80, 0x81 + uint16 LE, or 0x82 + uint32 LE.
 */

'use strict'

const MARKER = Buffer.from('NSString')
const OBJECT_REPLACEMENT = /￼/g // attachment placeholder inside the string

/**
 * @param {Buffer|Uint8Array|null|undefined} blob  message.attributedBody
 * @returns {string|null} the message text, or null when none can be read
 */
function decodeAttributedBody(blob) {
  if (!blob || !blob.length) return null
  const buf = Buffer.isBuffer(blob) ? blob : Buffer.from(blob)
  const at = buf.indexOf(MARKER)
  if (at < 0) return null
  const from = at + MARKER.length
  const plus = buf.indexOf(0x2b, from)
  if (plus < 0 || plus - from > 8) return null
  let p = plus + 1
  if (p >= buf.length) return null
  let len = buf[p]
  if (len === 0x81) {
    if (p + 3 > buf.length) return null
    len = buf.readUInt16LE(p + 1); p += 3
  } else if (len === 0x82) {
    if (p + 5 > buf.length) return null
    len = buf.readUInt32LE(p + 1); p += 5
  } else {
    p += 1
  }
  if (len <= 0 || p + len > buf.length) return null
  const text = buf.toString('utf8', p, p + len).replace(OBJECT_REPLACEMENT, '').trim()
  return text || null
}

/**
 * The text of a raw chat.db row: the text column when it has words, else the
 * decoded attributedBody. Null when the row carries no readable words (a
 * picture alone, a typing marker).
 */
function rowText(row) {
  if (row && typeof row.text === 'string' && row.text.trim()) return row.text
  return decodeAttributedBody(row && row.attributedBody)
}

module.exports = { decodeAttributedBody, rowText }
