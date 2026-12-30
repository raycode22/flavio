<script setup lang="ts">
import type { Tool } from './catalog'
import TextTool from './TextTool.vue'
import { useTextFormatter } from './textFormatter'

defineProps<{ tool: Extract<Tool, { availability: 'Available' }> }>()
const state = useTextFormatter()
</script>

<template>
  <TextTool :tool="tool" :state="state" action="Format" @run="state.format">
    <template #instructions>Remove spaces and tabs from both ends of each line. Keep internal spacing and blank lines. Line endings become LF.</template>
  </TextTool>
</template>
