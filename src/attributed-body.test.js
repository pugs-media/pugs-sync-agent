'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { decodeAttributedBody, rowText } = require('./attributed-body')

const { blob } = require('./attributed-body.fixture')

test('decodeAttributedBody: short string (one-byte length)', () => {
  assert.equal(decodeAttributedBody(blob("Yes I'll bump")), "Yes I'll bump")
})
test('decodeAttributedBody: long string (0x81 + uint16 length)', () => {
  const t = 'x'.repeat(300) + ' end'
  assert.equal(decodeAttributedBody(blob(t)), t)
})
test('decodeAttributedBody: 0x82 + uint32 length', () => {
  assert.equal(decodeAttributedBody(blob('hello there', { lenForm: 'u32' })), 'hello there')
})
test('decodeAttributedBody: multi-byte characters survive', () => {
  assert.equal(decodeAttributedBody(blob('I’ll send it 😂 tmrw')), 'I’ll send it 😂 tmrw')
})
test('decodeAttributedBody: attachment placeholder alone reads as no text', () => {
  assert.equal(decodeAttributedBody(blob('￼')), null)
})
test('decodeAttributedBody: placeholder is stripped from mixed text', () => {
  assert.equal(decodeAttributedBody(blob('￼Also look at this')), 'Also look at this')
})
test('decodeAttributedBody: null, empty and garbage never throw', () => {
  for (const b of [null, undefined, Buffer.alloc(0), Buffer.from('not a typedstream'), Buffer.from('NSString'), Buffer.from('NSString+')]) {
    assert.equal(decodeAttributedBody(b), null)
  }
})
test('decodeAttributedBody: a length that runs past the blob reads as no text', () => {
  const b = blob('hello')
  assert.equal(decodeAttributedBody(b.subarray(0, b.indexOf('hello') + 2)), null)
})
test('rowText: text column wins when it has words', () => {
  assert.equal(rowText({ text: 'from column', attributedBody: blob('from blob') }), 'from column')
})
test('rowText: falls back to the blob when text is NULL or blank', () => {
  assert.equal(rowText({ text: null, attributedBody: blob('from blob') }), 'from blob')
  assert.equal(rowText({ text: '  ', attributedBody: blob('from blob') }), 'from blob')
})
test('rowText: nothing readable is null', () => {
  assert.equal(rowText({ text: null, attributedBody: null }), null)
  assert.equal(rowText({ text: '' }), null)
})
