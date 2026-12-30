import { ref } from 'vue'
import { useTextTool } from './textTool'

export function useUrlComponent() {
  const state = useTextTool('flavio-url-component.txt', 32768)
  const { source, result, error, status, invalidate } = state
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
      error.value = encoding ? 'Enter text to encode.' : 'Enter a URL component to decode.'
      return
    }
    if (/[\uD800-\uDFFF]/u.test(text)) {
      error.value = 'Remove or correct the incomplete Unicode character.'
      return
    }
    if (encoding ? typeof encodeURIComponent !== 'function' : typeof decodeURIComponent !== 'function') {
      status.value = `This browser cannot ${mode.value} URL components. Try another browser.`
      return
    }
    try {
      // encodeURIComponent leaves five characters outside the unreserved set intact.
      result.value = encoding
        ? encodeURIComponent(text).replace(/[!'()*]/g, char => '%' + char.charCodeAt(0).toString(16).toUpperCase())
        : decodeURIComponent(text)
      status.value = encoding ? 'Encoded to a URL component.' : 'Decoded to UTF-8 text.'
    } catch (cause) {
      if (!encoding && cause instanceof URIError) {
        error.value = 'Use two hexadecimal digits after each % and valid UTF-8 bytes. Encode a literal % as %25.'
      } else {
        status.value = 'Could not convert locally. Retry with a smaller input.'
      }
    }
  }

  function reset() {
    state.reset()
    mode.value = 'encode'
  }

  return { ...state, mode, choose, convert, reset }
}
