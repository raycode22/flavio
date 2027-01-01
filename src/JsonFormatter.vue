<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { dataEvents } from './offline'
import TextTool from './TextTool.vue'
import type { Tool } from './catalog'
import { useTextTool } from './textTool'
import { maxLength, type JsonMode, type JsonResponse } from './jsonFormatter'

defineProps<{ tool: Extract<Tool, { availability: 'Available' }> }>()
const text = useTextTool('flavio-formatted.json', 32768)
const mode = ref<JsonMode>('pretty')
const busy = ref(false)
let active: Worker | undefined

function stop() {
  if (!active) return
  active.onmessage = active.onmessageerror = active.onerror = null
  active.terminate()
  active = undefined
  busy.value = false
}

watch(mode, () => {
  stop()
  text.invalidate()
}, { flush: 'sync' })

const state = {
  ...text,
  edit(value: string) {
    stop()
    text.edit(value)
  },
  reset() {
    stop()
    mode.value = 'pretty'
    text.reset()
  },
}

function cancel() {
  if (!active) return
  stop()
  text.status.value = 'Cancelled. Your source is unchanged.'
}
dataEvents.addEventListener('clear', cancel)
onUnmounted(() => dataEvents.removeEventListener('clear', cancel))

function run() {
  if (busy.value) return cancel()
  text.invalidate()
  if (text.source.value.length > maxLength) {
    text.status.value = 'Source too large. Try a smaller JSON value.'
    return
  }
  function failed() {
    stop()
    text.status.value = 'Local JSON worker unavailable. Retry or try a smaller value.'
  }
  try {
    const worker = new Worker(new URL('./json.worker.ts', import.meta.url), { type: 'module' })
    active = worker
    busy.value = true
    text.status.value = 'Validating and formatting…'
    worker.onerror = worker.onmessageerror = () => {
      if (worker === active) failed()
    }
    worker.onmessage = ({ data }: MessageEvent<JsonResponse>) => {
      if (worker !== active) return
      stop()
      text.status.value = ''
      if ('error' in data) text.error.value = data.error
      else if ('problem' in data) text.status.value = data.problem
      else {
        text.result.value = data.result
        text.status.value = 'Valid JSON. The result is ready to copy or download.'
      }
    }
    worker.postMessage({ source: text.source.value, mode: mode.value })
  } catch {
    failed()
  }
}
</script>

<template>
  <TextTool :tool="tool" :state="state" :action="busy ? 'Cancel' : 'Format and validate'" @run="run">
    <template #instructions>Enter one JSON value. Only whitespace outside strings changes. No schema checks or repairs. Source and result are each limited to 4,194,304 UTF-16 units.</template>
    <fieldset class="min-w-0">
      <legend class="font-bold">Output mode</legend>
      <div class="flex flex-wrap gap-x-6">
        <label><input v-model="mode" type="radio" name="mode" value="pretty"> Pretty (two spaces)</label>
        <label><input v-model="mode" type="radio" name="mode" value="compact"> Compact</label>
      </div>
    </fieldset>
  </TextTool>
</template>

<style scoped>
fieldset label { display: flex; align-items: center; gap: .5rem; min-height: 2.75rem; cursor: pointer; }
input { accent-color: var(--selected); width: 1.125rem; height: 1.125rem; }
</style>
