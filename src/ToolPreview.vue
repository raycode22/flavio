<script setup lang="ts">
import { categoryLabels, type Tool } from './catalog'

defineProps<{ tool: Extract<Tool, { availability: 'Upcoming' }> }>()
</script>

<template>
  <article class="info grid gap-5">
    <RouterLink to="/">← Back to catalog</RouterLink>
    <p class="eyebrow">{{ categoryLabels[tool.category] }} · {{ tool.availability }}</p>
    <h1>{{ tool.name }}</h1>
    <p>{{ tool.description }}</p>
    <p>This tool is not available in the preview.</p>
  </article>
</template>
