'use strict'
// Test helper: builds a blob shaped like chat.db's message.attributedBody.

// Build a blob shaped like chat.db's NSAttributedString typedstream around `text`.
function blob(text, { lenForm } = {}) {
  const body = Buffer.from(text, 'utf8')
  let len
  if (lenForm === 'u32') { len = Buffer.alloc(5); len[0] = 0x82; len.writeUInt32LE(body.length, 1) }
  else if (body.length >= 0x80 || lenForm === 'u16') { len = Buffer.alloc(3); len[0] = 0x81; len.writeUInt16LE(body.length, 1) }
  else len = Buffer.from([body.length])
  return Buffer.concat([
    Buffer.from('\x04\x0bstreamtyped\x81\xe8\x03\x84\x01@\x84\x84\x84\x12NSAttributedString\x00\x84\x84\x08NSObject\x00\x85\x92\x84\x84\x84\x08NSString', 'latin1'),
    Buffer.from([0x01, 0x94, 0x84, 0x01, 0x2b]), len, body,
    Buffer.from('\x86\x84\x02iI\x01\x05\x92\x84\x84\x84\x0cNSDictionary\x00', 'latin1'),
  ])
}

module.exports = { blob }
