import { computed, ref } from 'vue'

// Dense line breaks can make native textarea layout expensive even for small strings.
function resultPreview(text: string) {
  let end = Math.min(text.length, 32768)
  let breaks = 0
  for (const match of text.slice(0, end).matchAll(/\r\n?|\n/g)) {
    if (++breaks === 512) {
      end = match.index + match[0].length
      break
    }
  }
  if (end < text.length && /[\uD800-\uDBFF]/.test(text.charAt(end - 1))) end--
  return text.slice(0, end)
}

export function useTextTool(filename: string) {
  const extension = filename.slice(filename.lastIndexOf('.'))
  const type = extension === '.json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8'
  const source = ref('')
  const result = ref('')
  const error = ref('')
  const status = ref('')
  const preview = computed(() => resultPreview(result.value))
  const truncated = computed(() => preview.value.length < result.value.length)
  let revision = 0

  function invalidate() {
    revision++
    result.value = ''
    error.value = ''
    status.value = ''
  }

  function edit(text: string) {
    invalidate()
    source.value = text
  }

  async function copy() {
    if (!result.value) return
    // A late clipboard response must not replace feedback for a newer operation.
    const request = ++revision
    status.value = 'Copying…'
    try {
      await navigator.clipboard.writeText(result.value)
      if (request === revision) status.value = 'Result copied.'
    } catch {
      if (request === revision) status.value = truncated.value
        ? 'Could not copy. Download the full result instead of selecting the partial preview.'
        : 'Could not copy. Select the result and copy it manually.'
    }
  }

  function download() {
    if (!result.value) return
    revision++
    status.value = ''
    try {
      const link = document.createElement('a')
      if (!('download' in link)) throw new Error('Download unavailable')
      link.download = filename
      const url = URL.createObjectURL(new Blob([result.value], { type }))
      try {
        link.href = url
        link.click()
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 0)
      }
    } catch {
      status.value = 'Could not start the download. Copy the result instead.'
    }
  }

  function reset() {
    edit('')
  }

  return { source, result, extension, preview, truncated, error, status, edit, invalidate, copy, download, reset }
}
