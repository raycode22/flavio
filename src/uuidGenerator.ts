import { useTextTool } from './textTool'

const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

export function useUuidGenerator() {
  const state = useTextTool('flavio-uuid.txt')
  const { result, error, status, invalidate } = state

  function generate() {
    invalidate()
    try {
      if (!globalThis.isSecureContext || typeof globalThis.crypto?.randomUUID !== 'function') {
        error.value = 'Secure UUID generation is unavailable. Open Flavio over HTTPS in a browser that supports crypto.randomUUID().'
        return
      }
      const uuid = globalThis.crypto.randomUUID()
      if (typeof uuid !== 'string' || !uuidV4.test(uuid)) {
        error.value = 'The browser returned an invalid version 4 UUID. Try another browser.'
        return
      }
      result.value = uuid
      status.value = 'Version 4 UUID generated.'
    } catch {
      error.value = 'Secure UUID generation failed. Try again or use another browser.'
    }
  }

  return { ...state, generate }
}
