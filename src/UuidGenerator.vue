<script setup lang="ts">
import TextTool from './TextTool.vue'
import type { Tool } from './catalog'
import { useUuidGenerator } from './uuidGenerator'

defineProps<{ tool: Extract<Tool, { availability: 'Available' }> }>()
const state = useUuidGenerator()
</script>

<template>
  <TextTool :tool="tool" :state="state" without-source action="Generate" @run="state.generate">
    <template #instructions>Generate one lowercase version 4 UUID using your browser’s secure randomness. Each run replaces the previous result. Uniqueness isn’t guaranteed.</template>
  </TextTool>
</template>
