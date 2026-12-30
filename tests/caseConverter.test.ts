import { expect, test, vi } from 'vitest'
import { useCaseConverter } from '../src/caseConverter'

test.each([
  [true, 'Été 42!', 'ÉTÉ 42!'],
  [false, 'ÉTÉ 42!', 'été 42!'],
  [true, ' \tStraße  42!\r\ne\u0301\r<em>α</em>\n🙂\u00a0', ' \tSTRASSE  42!\r\nE\u0301\r<EM>Α</EM>\n🙂\u00a0'],
  [false, 'İ ΟΣ\n\nÉTÉ?', 'i\u0307 ος\n\nété?'],
] as const)('converts %s: %j without changing the source', (upper, source, expected) => {
  const tool = useCaseConverter()
  tool.edit(source)
  tool.choose(upper)
  expect(tool.result.value).toBe('')
  tool.convert()
  expect(tool.source.value).toBe(source)
  expect(tool.result.value).toBe(expected)
})

test.each(['', ' \t\r\n\u00a0'])('rejects %j after success and allows correction', source => {
  const tool = useCaseConverter()
  tool.edit('before')
  tool.convert()
  tool.edit(source)
  expect(tool.result.value).toBe('')
  tool.convert()
  expect(tool.source.value).toBe(source)
  expect(tool.error.value).toMatch(/enter text/i)
  expect(tool.result.value).toBe('')
  expect(tool.status.value).toBe('')
  tool.edit('retry')
  tool.convert()
  expect(tool.error.value).toBe('')
  expect(tool.result.value).toBe('RETRY')
})

test('mode changes invalidate output and reset clears success or validation state', () => {
  const tool = useCaseConverter()
  tool.edit('MiXeD')
  tool.convert()
  tool.choose(false)
  expect(tool.result.value).toBe('')
  expect(tool.status.value).toBe('')
  tool.convert()
  expect(tool.result.value).toBe('mixed')
  tool.reset()
  expect(tool.uppercase.value).toBe(true)
  expect(tool.source.value).toBe('')
  expect(tool.result.value).toBe('')
  expect(tool.status.value).toBe('')
  tool.convert()
  tool.reset()
  expect(tool.error.value).toBe('')
})

test('pending clipboard feedback cannot survive reset', async () => {
  let finish!: () => void
  const pending = new Promise<void>(resolve => { finish = resolve })
  vi.stubGlobal('navigator', { clipboard: { writeText: () => pending } })
  try {
    const tool = useCaseConverter()
    tool.edit('before')
    tool.convert()
    const copying = tool.copy()
    expect(tool.status.value).not.toMatch(/copied/i)
    tool.reset()
    finish()
    await copying
    expect(tool.status.value).toBe('')
  } finally {
    vi.unstubAllGlobals()
  }
})
