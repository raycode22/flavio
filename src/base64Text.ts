import { ref } from 'vue'
import { useTextTool } from './textTool'

function encode(text: string) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  // Keep each call below browser argument limits, even for large pasted text.
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
  }
  return btoa(binary)
}

function decode(text: string) {
  if (text.length % 4 || /[^A-Za-z0-9+/=]/.test(text)) return
  let binary: string
  try {
    binary = atob(text)
  } catch (error) {
    if (error instanceof DOMException && error.name === 'InvalidCharacterError') return
    throw error
  }
  // atob accepts non-zero unused bits. Only the canonical spelling is valid.
  if (btoa(binary) !== text) return
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
  try {
    return decoder.decode(bytes)
  } catch (error) {
    if (error instanceof TypeError) return null
    throw error
  }
}

export function useBase64Text() {
  const state = useTextTool('flavio-base64.txt', 32768)
  const { source, result, status, error, invalidate } = state
  const mode = ref<'encode' | 'decode'>('encode')

  function choose(direction: typeof mode.value) {
    invalidate()
    mode.value = direction
  }

  function convert() {
    invalidate()
    const text = source.value
    const encoding = mode.value === 'encode'
    if (!text) {
      error.value = encoding ? 'Enter text to encode.' : 'Enter standard Base64 to decode.'
      return
    }
    if (typeof btoa !== 'function' || (encoding ? typeof TextEncoder !== 'function'
      : typeof atob !== 'function' || typeof TextDecoder !== 'function')) {
      status.value = `This browser cannot ${mode.value} Base64 text. Try a browser with UTF-8 and Base64 support.`
      return
    }
    try {
      if (encoding) {
        if (/[\uD800-\uDFFF]/u.test(text)) {
          error.value = 'Remove or correct the incomplete Unicode character before encoding.'
          return
        }
        result.value = encode(text)
      } else {
        const decoded = decode(text)
        if (decoded === undefined) {
          error.value = 'Use standard Base64 with correct padding and no whitespace or URL-safe characters.'
          return
        }
        if (decoded === null) {
          error.value = 'These bytes are not valid UTF-8. Use Base64 encoded from UTF-8 text.'
          return
        }
        result.value = decoded
      }
      status.value = encoding ? 'Encoded to Base64.' : 'Decoded to UTF-8 text.'
    } catch {
      status.value = 'Could not convert locally. Retry with a smaller input.'
    }
  }

  function reset() {
    state.reset()
    mode.value = 'encode'
  }

  return { ...state, mode, choose, convert, reset }
}
