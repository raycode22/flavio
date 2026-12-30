import { useTextTool } from './textTool'

function trimEdges(line: string) {
  let start = 0
  let end = line.length
  while (line[start] === ' ' || line[start] === '\t') start++
  while (end > start && (line[end - 1] === ' ' || line[end - 1] === '\t')) end--
  return line.slice(start, end)
}

export function useTextFormatter() {
  const state = useTextTool('flavio-formatted.txt')
  const { source, result, error, status, invalidate } = state

  function format() {
    invalidate()
    if (!source.value) {
      error.value = 'Enter or paste text to format.'
      return
    }
    result.value = source.value.split(/\r\n?|\n/).map(trimEdges).join('\n')
    status.value = result.value
      ? 'Formatted. The result is ready to copy or download.'
      : 'The result is empty. The source contained only spaces or tabs.'
  }

  return { ...state, format }
}
