<script setup lang="ts">
import TextTool from './TextTool.vue'
import type { Tool } from './catalog'
import { useUrlComponent } from './urlComponent'

defineProps<{ tool: Extract<Tool, { availability: 'Available' }> }>()
const state = useUrlComponent()
const { mode, choose } = state
</script>

<template>
  <TextTool :tool="tool" :state="state" action="Convert" @run="state.convert">
    <template #instructions>Encode or decode one URL component using UTF-8. Spaces encode as %20. Decoding keeps + as a plus sign and never opens links.</template>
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
