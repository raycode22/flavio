import { expect, test, vi } from 'vitest'
import { useBase64Text } from '../src/base64Text'

test.each([
  ['café', 'Y2Fmw6k='], ['a', 'YQ=='], ['abc', 'YWJj'], ['\uFEFF', '77u/'],
  [' \t\r\n ', 'IAkNCiA='], ['🙂雪', '8J+Zgumbqg=='], ['\uFFFD', '77+9'], ['\0', 'AA=='],
])('round trips exact UTF-8 bytes for %j', (text, encoded) => {
  const tool = useBase64Text()
  tool.edit(text)
  tool.convert()
  expect(tool.result.value).toBe(encoded)
  tool.choose('decode')
  expect(tool.result.value).toBe('')
  tool.edit(encoded)
  tool.convert()
  expect(tool.result.value).toBe(text)
})

test.each(['%%%', 'YQ=', 'YQ', 'YQ===', 'Y=Q=', '=YQ=', 'YQ==YWJj', 'YR==', 'YWJ=',
  ' YQ==', 'YQ==\n', 'Y Q\t= = ', 'YWJj    ', '8J-Zgg==', '77_9'])('rejects noncanonical Base64 %j', value => {
  const tool = useBase64Text()
  tool.choose('decode')
  tool.edit(value)
  tool.convert()
  expect(tool.error.value).toMatch(/standard Base64/)
  expect(tool.result.value).toBe('')
  expect(tool.source.value).toBe(value)
})

test.each(['/w==', 'wK8=', '4oI=', '7aCA'])('rejects invalid UTF-8 %s without replacement', value => {
  const tool = useBase64Text()
  tool.choose('decode')
  tool.edit(value)
  tool.convert()
  expect(tool.error.value).toMatch(/not valid UTF-8/)
  expect(tool.result.value).toBe('')
})

test.each(['\ud800', 'x\udfff'])('rejects unpaired surrogates %j before encoding', value => {
  const tool = useBase64Text()
  tool.edit(value)
  tool.convert()
  expect(tool.error.value).toMatch(/Unicode/)
  expect(tool.result.value).toBe('')
})

test('missing capabilities affect only their direction', () => {
  const tool = useBase64Text()
  try {
    vi.stubGlobal('TextDecoder', undefined)
    tool.edit('YWJj')
    tool.choose('decode')
    tool.convert()
    expect(tool.status.value).toMatch(/cannot decode/)
    expect(tool.result.value).toBe('')
    tool.choose('encode')
    tool.convert()
    expect(tool.result.value).toBe('WVdKag==')
  } finally {
    vi.unstubAllGlobals()
  }
})

test('large multibyte input preserves full output across chunk and preview boundaries', () => {
  const text = '雪🙂'.repeat(24000)
  const tool = useBase64Text()
  tool.edit(text)
  tool.convert()
  const encoded = Buffer.from(text).toString('base64')
  expect(tool.result.value).toBe(encoded)
  expect(tool.preview.value).toBe(encoded.slice(0, 32768))
  tool.choose('decode')
  tool.edit(encoded)
  tool.convert()
  expect(tool.result.value).toBe(text)
  expect(tool.preview.value).toBe(text.slice(0, 32767))
})
