import { computed, ref } from 'vue'

export function useTextTool(filename: string, previewLimit = Infinity) {
  const extension = filename.slice(filename.lastIndexOf('.'))
  const type = extension === '.json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8'
  const source = ref('')
  const result = ref('')
  const error = ref('')
  const status = ref('')
  const truncated = computed(() => result.value.length > previewLimit)
  const preview = computed(() => {
    if (!truncated.value) return result.value
    const last = result.value.charCodeAt(previewLimit - 1)
    return result.value.slice(0, last >= 0xd800 && last <= 0xdbff ? previewLimit - 1 : previewLimit)
  })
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
