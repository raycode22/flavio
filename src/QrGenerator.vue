<script setup lang="ts">
import { ref, watch } from 'vue'
import { encode } from 'uqr'
import type { Tool } from './catalog'
import FluentIcon from './FluentIcon.vue'
import TextTool from './TextTool.vue'
import { useTextTool } from './textTool'

defineProps<{ tool: Extract<Tool, { availability: 'Available' }> }>()
const state = useTextTool('flavio-qr.png')
const canvas = ref<HTMLCanvasElement>()
const ready = ref(false)
const capacity = 2331 // QR version 40, byte mode, medium error correction.

function clearPreview() {
  ready.value = false
  if (canvas.value) canvas.value.width = 0
}
watch(state.source, clearPreview, { flush: 'sync' })

function generate() {
  state.invalidate()
  clearPreview()
  const source = state.source.value
  if (!source.trim()) {
    state.error.value = 'Enter text or a link to create a QR code.'
    return
  }
  const bytes = source.length <= capacity ? new TextEncoder().encode(source) : undefined
  if (!bytes || bytes.length > capacity) {
    state.error.value = 'Shorten the text to 2,331 UTF-8 bytes or fewer. Some characters use several bytes.'
    return
  }
  if (/[\uD800-\uDFFF]/u.test(source)) {
    state.error.value = 'The text contains an incomplete character. Replace it and try again.'
    return
  }
  try {
    const image = canvas.value
    if (!image) throw new Error('Preview unavailable')
    const ctx = image.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    const { size, data } = encode(Array.from(bytes), { border: 4, ecc: 'M' })
    const scale = Math.ceil(512 / size)
    image.width = image.height = scale * size
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, image.width, image.height)
    ctx.fillStyle = '#000'
    data.forEach((row, y) => row.forEach((dark, x) => {
      if (dark) ctx.fillRect(x * scale, y * scale, scale, scale)
    }))
    ready.value = true
    state.status.value = 'QR code ready. Anyone who scans it can read the text.'
  } catch {
    state.status.value = 'Could not draw the QR code in this browser. Try again or use another browser.'
  }
}

function download() {
  if (!ready.value || !canvas.value) return
  try {
    const link = document.createElement('a')
    if (!('download' in link)) throw new Error('Download unavailable')
    link.href = canvas.value.toDataURL('image/png')
    if (!link.href.startsWith('data:image/png;')) throw new Error('PNG unavailable')
    link.download = 'flavio-qr.png'
    link.click()
    state.status.value = 'PNG download requested.'
  } catch {
    state.status.value = 'Could not start the download. Try saving the preview as an image.'
  }
}
</script>

<template>
  <TextTool :tool="tool" :state="state" action="Generate QR code" @run="generate">
    <template #instructions>Enter text or a link, up to 2,331 UTF-8 bytes. Links are never opened. Spaces and line breaks are included.</template>
    <template #output>
      <h2>Preview</h2>
      <p v-if="!ready">Generate a code to see it here.</p>
      <canvas v-show="ready" ref="canvas" role="img" aria-label="QR code for the current source text" />
      <button :disabled="!ready" @click="download"><FluentIcon name="arrow-download" />Download PNG</button>
    </template>
  </TextTool>
</template>

<style scoped>
canvas { width: min(100%, 19rem); height: auto; align-self: center; image-rendering: pixelated; forced-color-adjust: none; }
</style>
