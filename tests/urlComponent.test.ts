import { expect, test, vi } from 'vitest'
import { useUrlComponent } from '../src/urlComponent'

test.each([
  ['a+b /é', 'a%2Bb%20%2F%C3%A9'],
  ['AZaz09-._~', 'AZaz09-._~'],
  ["!'()*:/?#[]@&=,$;%", '%21%27%28%29%2A%3A%2F%3F%23%5B%5D%40%26%3D%2C%24%3B%25'],
  [' \t\r\n ', '%20%09%0D%0A%20'],
  ['\uFEFF雪🙂\0e\u0301', '%EF%BB%BF%E9%9B%AA%F0%9F%99%82%00e%CC%81'],
])('round trips %j with uppercase UTF-8 escapes', (source, encoded) => {
  const tool = useUrlComponent()
  tool.edit(source)
  tool.convert()
  expect(tool.result.value).toBe(encoded)
  tool.choose('decode')
  tool.edit(encoded)
  tool.convert()
  expect(tool.result.value).toBe(source)
})

test('decodes exactly once without form decoding, trimming or normalizing literal text', () => {
  const tool = useUrlComponent()
  tool.choose('decode')
  tool.edit(' +%2b%252F%c3%a9 雪 ')
  tool.convert()
  expect(tool.result.value).toBe(' ++%2Fé 雪 ')
})

test.each(['%', 'x%2', '%ZZ', 'ok%20%4g', '%FF', '%C0%AF', '%E2%82', '%ED%A0%80', '%F4%90%80%80'])(
  'rejects malformed escapes or invalid UTF-8 in %s without partial output', source => {
    const tool = useUrlComponent()
    tool.choose('decode')
    tool.edit(source)
    tool.convert()
    expect(tool.error.value).toMatch(/hexadecimal.*UTF-8/)
    expect(tool.source.value).toBe(source)
    expect(tool.result.value).toBe('')
  },
)

test.each(['encode', 'decode'] as const)('%s refuses empty or incomplete Unicode input', direction => {
  const tool = useUrlComponent()
  tool.choose(direction)
  tool.convert()
  expect(tool.error.value).toContain('Enter')
  for (const source of ['\ud800', 'x\udfff']) {
    tool.edit(source)
    tool.convert()
    expect(tool.error.value).toContain('Unicode')
    expect(tool.result.value).toBe('')
  }
})

test('missing decoding support does not disable encoding', () => {
  const tool = useUrlComponent()
  try {
    vi.stubGlobal('decodeURIComponent', undefined)
    tool.edit('+')
    tool.choose('decode')
    tool.convert()
    expect(tool.status.value).toContain('cannot decode')
    expect(tool.result.value).toBe('')
    tool.choose('encode')
    tool.convert()
    expect(tool.result.value).toBe('%2B')
  } finally {
    vi.unstubAllGlobals()
  }
})
