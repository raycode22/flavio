import { afterEach, expect, test, vi } from 'vitest'
import { useUuidGenerator } from '../src/uuidGenerator'

const first = '01234567-89ab-4cde-8fab-0123456789ab'
const second = 'ffffffff-ffff-4fff-bfff-ffffffffffff'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('each deliberate action calls the secure platform once and replaces only this visit’s result', () => {
  const randomUUID = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second)
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('crypto', { randomUUID })
  const state = useUuidGenerator()
  const other = useUuidGenerator()
  expect(randomUUID).not.toHaveBeenCalled()
  state.generate()
  expect(state.result.value).toBe(first)
  state.generate()
  expect(state.result.value).toBe(second)
  expect(other.result.value).toBe('')
  state.reset()
  expect(state.result.value).toBe('')
  expect(state.status.value).toBe('')
  expect(randomUUID).toHaveBeenCalledTimes(2)
})

test('insecure context, missing capabilities and exceptions never fall back or retain an identifier', () => {
  const randomUUID = vi.fn(() => first)
  const getRandomValues = vi.fn()
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('crypto', { randomUUID, getRandomValues })
  const state = useUuidGenerator()
  const insecure = vi.spyOn(Math, 'random')
  state.generate()
  vi.stubGlobal('isSecureContext', false)
  state.generate()
  expect(randomUUID).toHaveBeenCalledTimes(1)
  expect(state.result.value).toBe('')
  expect(state.error.value).toContain('HTTPS')
  vi.stubGlobal('isSecureContext', true)
  for (const api of [undefined, { getRandomValues }, { randomUUID: () => { throw new Error('failure') } }]) {
    vi.stubGlobal('crypto', api)
    state.generate()
    expect(state.result.value).toBe('')
    expect(state.status.value).toBe('')
    expect(state.error.value).toContain('Secure UUID generation')
    state.reset()
    expect(state.error.value).toBe('')
  }
  expect(getRandomValues).not.toHaveBeenCalled()
  expect(insecure).not.toHaveBeenCalled()
})

test.each([
  first.toUpperCase(), first.replace('-4', '-7'), first.replace('-8fab', '-cfab'),
  first.replace('-8fab', '-7fab'), first.replace('-', ''), first.slice(1), first + '\n',
  first.replace('0', 'g'), null, [first],
])('rejects invalid native output %j without publishing or repairing it', value => {
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('crypto', { randomUUID: vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(value) })
  const state = useUuidGenerator()
  state.generate()
  state.generate()
  expect(state.result.value).toBe('')
  expect(state.error.value).toContain('invalid version 4 UUID')
  expect(state.status.value).toBe('')
})
