<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Tool } from './catalog'
import FluentIcon from './FluentIcon.vue'
import TextTool from './TextTool.vue'
import { useTextTool } from './textTool'
import { convertLength, units } from './length'

defineProps<{ tool: Extract<Tool, { availability: 'Available' }> }>()
const from = ref<keyof typeof units>('km')
const to = ref<keyof typeof units>('m')
const text = useTextTool('flavio-length.txt')
watch([from, to], text.invalidate, { flush: 'sync' })
const state = {
  ...text,
  reset() {
    from.value = 'km'
    to.value = 'm'
    text.reset()
  },
}
function swap() {
  const previous = from.value
  from.value = to.value
  to.value = previous
}
function convert() {
  text.invalidate()
  const result = convertLength(text.source.value, from.value, to.value)
  if (!result) {
    text.error.value = 'Enter a nonnegative number like 1.25, up to 64 characters. Use a decimal point and no commas or units.'
    return
  }
  text.result.value = result
  text.status.value = `Converted length: ${result}.`
}
</script>

<template>
  <TextTool :tool="tool" :state="state" action="Convert" decimal @run="convert">
    <template #instructions>Enter a length such as 1.25 and choose the units. Results are exact, without rounding.</template>
    <div class="unit-controls">
      <label><span id="length-from">From</span>
        <select v-model="from" aria-labelledby="length-from"><option v-for="(name, unit) in units" :key="unit" :value="unit">{{ name }} ({{ unit }})</option></select>
      </label>
      <button aria-label="Swap units" title="Swap units" @click="swap"><FluentIcon name="arrow-swap" /></button>
      <label><span id="length-to">To</span>
        <select v-model="to" aria-labelledby="length-to"><option v-for="(name, unit) in units" :key="unit" :value="unit">{{ name }} ({{ unit }})</option></select>
      </label>
    </div>
  </TextTool>
</template>

<style scoped>
.unit-controls { display: flex; gap: .75rem; flex-wrap: wrap; align-items: end; }
label { display: grid; gap: .375rem; font-weight: 600; flex: 1 1 11rem; min-width: 0; grid-template-columns: minmax(0, 1fr); }
button { padding: .5rem; min-width: 2.75rem; }
</style>
