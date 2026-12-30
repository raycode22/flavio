<script setup lang="ts">
import TextTool from './TextTool.vue'
import type { Tool } from './catalog'
import { useBase64Text } from './base64Text'

defineProps<{ tool: Extract<Tool, { availability: 'Available' }> }>()
const state = useBase64Text()
const { mode, choose } = state
</script>

<template>
  <TextTool :tool="tool" :state="state" action="Convert" @run="state.convert">
    <template #instructions>Encode UTF-8 text, including spaces and line breaks. To decode, use standard padded Base64 without whitespace.</template>
    <fieldset class="min-w-0">
      <legend class="font-bold">Direction</legend>
      <div class="flex flex-wrap gap-x-6">
        <label><input type="radio" name="direction" :checked="mode === 'encode'" @change="choose('encode')"> Encode</label>
        <label><input type="radio" name="direction" :checked="mode === 'decode'" @change="choose('decode')"> Decode</label>
      </div>
    </fieldset>
  </TextTool>
</template>

<style scoped>
fieldset label { display: flex; align-items: center; gap: .5rem; min-height: 2.75rem; cursor: pointer; }
input { accent-color: var(--selected); width: 1.125rem; height: 1.125rem; }
</style>
