<script setup lang="ts">
import TextTool from './TextTool.vue'
import type { Tool } from './catalog'
import { useCaseConverter } from './caseConverter'

defineProps<{ tool: Extract<Tool, { availability: 'Available' }> }>()
const state = useCaseConverter()
const { uppercase, choose } = state
</script>

<template>
  <TextTool :tool="tool" :state="state" action="Convert" @run="state.convert">
    <template #instructions>{{ tool.description }} Conversion uses Unicode rules, not language-specific rules.</template>
    <fieldset class="min-w-0">
      <legend class="font-bold">Convert to</legend>
      <div class="flex flex-wrap gap-x-6">
        <label><input type="radio" name="case" :checked="uppercase" @change="choose(true)"> Uppercase</label>
        <label><input type="radio" name="case" :checked="!uppercase" @change="choose(false)"> Lowercase</label>
      </div>
    </fieldset>
  </TextTool>
</template>

<style scoped>
fieldset label { display: flex; align-items: center; gap: .5rem; min-height: 2.75rem; cursor: pointer; }
input { accent-color: var(--selected); width: 1.125rem; height: 1.125rem; }
</style>
