import { expect, test } from 'vitest'
import { useTextFormatter } from '../src/textFormatter'

test.each([
  ['  a  b  \n\n\tc ', 'a  b\n\nc'],
  ['\t\tfirst\t \tsecond\t\t', 'first\t \tsecond'],
  ['\r\n  α🙂 \r\n \t\r\n\r\n e\u0301\t\r\n', '\nα🙂\n\n\ne\u0301\n'],
  [' \ra\rb\r', '\na\nb\n'],
  [' \n\t\r\n \r ', '\n\n\n'],
  [' \u00a0 雪\u2028  字 \u00a0\t', '\u00a0 雪\u2028  字 \u00a0'],
])('formats %j without changing the source', (source, expected) => {
  const tool = useTextFormatter()
  tool.edit(source)
  tool.format()
  expect(tool.result.value).toBe(expected)
  expect(tool.source.value).toBe(source)
  expect(tool.error.value).toBe('')
})

test.each(['   ', '\t\t', ' \t '])('identifies an empty result from %j after success', source => {
  const tool = useTextFormatter()
  tool.edit(' note ')
  tool.format()
  expect(tool.result.value).toBe('note')
  tool.edit(source)
  expect(tool.result.value).toBe('')
  expect(tool.status.value).toBe('')
  tool.format()
  expect(tool.source.value).toBe(source)
  expect(tool.error.value).toBe('')
  expect(tool.result.value).toBe('')
  expect(tool.status.value).toMatch(/result is empty/i)
})

test('empty input requires correction; reset clears both validation and successful output', () => {
  const tool = useTextFormatter()
  tool.format()
  expect(tool.error.value).toMatch(/enter or paste/i)
  expect(tool.status.value).toBe('')
  tool.reset()
  expect(tool.error.value).toBe('')
  tool.edit(' ok ')
  tool.format()
  expect(tool.result.value).toBe('ok')
  tool.reset()
  expect(tool.source.value).toBe('')
  expect(tool.result.value).toBe('')
  expect(tool.status.value).toBe('')
})
