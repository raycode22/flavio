export type JsonMode = 'pretty' | 'compact'
export type JsonResponse = { result: string } | { error: string } | { problem: string }

// Bound both worker transfers and quadratic indentation growth, not JSON nesting itself.
export const maxLength = 4 * 1024 * 1024

export function formatJson(source: string, mode: JsonMode): string {
  const pretty = mode === 'pretty'
  const closes: string[] = []
  const parts: string[] = []
  let length = 0
  let pos = 0

  function invalid(message: string): never {
    let line = 1
    let start = 0
    for (let i = 0; i < pos; i++) {
      if (source[i] === '\r' || source[i] === '\n') {
        if (source[i] === '\r' && source[i + 1] === '\n') i++
        line++
        start = i + 1
      }
    }
    throw new SyntaxError(`Invalid JSON at line ${line}, column ${pos - start + 1}. ${message}`)
  }

  // Compare every emitted non-trivia span with the original, including string interiors.
  function checkedOutput() {
    const output = parts.join('')
    let offset = 0
    let quoted = false
    let escaped = false
    for (let i = 0; i < source.length; i++) {
      const char = source.charAt(i)
      if (!quoted) {
        if (/[ \t\r\n]/.test(char)) continue
        while (/[ \t\r\n]/.test(output.charAt(offset))) offset++
      }
      if (char !== output[offset++]) throw new Error('JSON token mismatch')
      if (escaped) escaped = false
      else if (quoted && char === '\\') escaped = true
      else if (char === '"') quoted = !quoted
    }
    if (offset !== output.length) throw new Error('Unexpected output')
    return output
  }

  function append(text: string) {
    length += text.length
    if (length > maxLength) throw new RangeError('Result too large. Try Compact or a smaller value.')
    parts.push(text)
  }

  function indent() {
    if (pretty) append('\n' + '  '.repeat(closes.length))
  }

  function skipWhitespace() {
    while (pos < source.length && /[ \t\r\n]/.test(source.charAt(pos))) pos++
  }

  function scanString() {
    pos++
    while (pos < source.length) {
      if (source[pos] === '"') {
        pos++
        return
      }
      const code = source.codePointAt(pos)!
      if (code < 32) invalid('Escape control characters inside strings.')
      // UTF-8 exports would silently replace an unpaired raw surrogate.
      if (code >= 0xd800 && code <= 0xdfff) invalid('Use a Unicode character or a \\uXXXX escape for UTF-8 export.')
      if (source[pos] !== '\\') {
        pos += code > 0xffff ? 2 : 1
        continue
      }
      pos++
      if (source[pos] === 'u') {
        pos++
        for (let i = 0; i < 4; i++) {
          if (!/[0-9a-fA-F]/.test(source.charAt(pos))) invalid('Use four hexadecimal digits after \\u.')
          pos++
        }
      } else {
        if (!/["\\/bfnrt]/.test(source.charAt(pos))) invalid('Use a valid JSON escape.')
        pos++
      }
    }
    invalid('Close the string with a double quote.')
  }

  function digits() {
    if (!/[0-9]/.test(source.charAt(pos))) invalid('Expected a digit.')
    while (/[0-9]/.test(source.charAt(pos))) pos++
  }

  function scanValue() {
    const first = source.charAt(pos)
    if (first === '"') return scanString()
    if (first === '-' || /[0-9]/.test(first)) {
      if (first === '-') pos++
      if (source[pos] === '0') {
        pos++
        if (/[0-9]/.test(source.charAt(pos))) invalid('Remove the leading zero.')
      } else digits()
      if (source[pos] === '.') {
        pos++
        digits()
      }
      if (/[eE]/.test(source.charAt(pos))) {
        pos++
        if (/[+-]/.test(source.charAt(pos))) pos++
        digits()
      }
      return
    }
    const literal = first === 't' ? 'true' : first === 'f' ? 'false' : first === 'n' ? 'null' : ''
    if (!literal) invalid('Expected a JSON value.')
    for (const char of literal) {
      if (source[pos] !== char) invalid(`Expected ${literal}.`)
      pos++
    }
  }

  skipWhitespace()
  if (pos === source.length) invalid('Enter or paste one JSON value.')
  let expect: 'key' | 'colon' | 'value' | 'separator' = 'value'
  while (true) {
    skipWhitespace()
    const start = pos
    const char = source[pos]
    if (expect === 'separator') {
      const close = closes.at(-1)
      if (!close) {
        if (pos !== source.length) invalid('Remove extra content after the JSON value.')
        return checkedOutput()
      }
      if (char === close) {
        closes.pop()
        indent()
        append(close)
        pos++
      } else if (char === ',') {
        append(',')
        pos++
        indent()
        expect = close === '}' ? 'key' : 'value'
      } else invalid(`Expected a comma or ${close}.`)
    } else if (expect === 'key') {
      if (char !== '"') invalid('Expected a double-quoted property name.')
      scanString()
      append(source.slice(start, pos))
      expect = 'colon'
    } else if (expect === 'colon') {
      if (char !== ':') invalid('Expected a colon after the property name.')
      append(pretty ? ': ' : ':')
      pos++
      expect = 'value'
    } else if (char === '{' || char === '[') {
      const close = char === '{' ? '}' : ']'
      append(char)
      pos++
      skipWhitespace()
      // Only a newly opened container may end without a key or value.
      if (source[pos] === close) {
        append(close)
        pos++
        expect = 'separator'
      } else {
        closes.push(close)
        indent()
        expect = char === '{' ? 'key' : 'value'
      }
    } else {
      scanValue()
      append(source.slice(start, pos))
      expect = 'separator'
    }
  }
}
