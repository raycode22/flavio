import { ref } from 'vue'
import { useTextTool } from './textTool'

export function useCaseConverter() {
  const state = useTextTool('flavio-case.txt')
  const { source, result, error, status, invalidate } = state
  const uppercase = ref(true)

  function choose(upper: boolean) {
    invalidate()
    uppercase.value = upper
  }

  function convert() {
    invalidate()
    if (!/\S/u.test(source.value)) {
      error.value = 'Enter text with at least one non-whitespace character.'
      return
    }
    result.value = uppercase.value ? source.value.toUpperCase() : source.value.toLowerCase()
    status.value = 'Converted. The result is ready to copy or download.'
  }

  function reset() {
    state.reset()
    uppercase.value = true
  }

  return { ...state, uppercase, choose, convert, reset }
}
