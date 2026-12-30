import { expect, test } from 'vitest'
import { formatJson } from '../src/jsonFormatter'

const fixture = '{"n":9007199254740993,"n":1e3,"s":"a  b"}'
const escaped = String.raw`"雪🙂 ,:{}[] \t \u00Af \\ \" \/ \b\f\n\r"`

test.each([
  [fixture, '{\n  "n": 9007199254740993,\n  "n": 1e3,\n  "s": "a  b"\n}'],
  ['"🙂\\ud800x\\uDC00"', '"🙂\\ud800x\\uDC00"'],
  [`{"2":[true,{},[],${escaped}],"1":-0.100E+03}`, `{
  "2": [
    true,
    {},
    [],
    ${escaped}
  ],
  "1": -0.100E+03
}`],
  ...['null', 'false', 'true', escaped, '1e999', '-0', '0.001e-2', '""', '[]', '{}'].map(value => [value, value] as const),
] as const)('preserves exact spelling and structure of %s', (compact, pretty) => {
  expect(() => JSON.parse(pretty)).not.toThrow()
  expect(formatJson(`\t${pretty}\r\n`, 'compact')).toBe(compact)
  expect(formatJson(` ${compact} `, 'pretty')).toBe(pretty)
})

test.each(['\ud800', '\udfff'])('rejects raw unpaired surrogate %j before lossy UTF-8 export', unit => {
  expect(() => formatJson(`[\n  "${unit}"]`, 'pretty')).toThrow(/line 2, column 4.*UTF-8/)
  expect(() => formatJson(`{"${unit}":0}`, 'compact')).toThrow(/line 1, column 3.*UTF-8/)
})

test.each([
  ['', 1, 1], [' \r\n\t', 2, 2], ['{"x":}', 1, 6], ['[1,]', 1, 4], ['{"x":1,}', 1, 8],
  ['[1 2]', 1, 4], ['{"a" 1}', 1, 6], ['[\r\n  4,\r  }', 3, 3], ['[1', 1, 3],
  ['{x:1}', 1, 2], ['[}', 1, 2], ['[[]}', 1, 4], ['"open', 1, 6], ['"a\nb"', 1, 3],
  ['"\\u00G0"', 1, 6], ['"\\x"', 1, 3], ['"\\', 1, 3], ['01', 1, 2], ['-01', 1, 3],
  ['+2', 1, 1], ['1.', 1, 3], ['1e-', 1, 4], ['-.2', 1, 2], ['NaN', 1, 1], ['tru', 1, 4],
  ['{}\n null', 2, 2], ['/* */[]', 1, 1], ['\u00a0null', 1, 1], ['0//', 1, 2],
] as const)('rejects %j at its original location', (source, line, column) => {
  expect(() => JSON.parse(source)).toThrow()
  for (const mode of ['pretty', 'compact'] as const) {
    expect(() => formatJson(source, mode)).toThrow(`line ${line}, column ${column}.`)
  }
})

test('deep compact input needs no recursion; excessive indentation fails without partial output', () => {
  const deep = '['.repeat(20000) + 'null' + ']'.repeat(20000)
  expect(formatJson(deep, 'compact')).toBe(deep)
  expect(() => formatJson(deep, 'pretty')).toThrow(RangeError)
})
