<script setup lang="ts">
import { paths, type IconName } from './icons'

defineProps<{ name: IconName }>()
</script>

<template>
  <svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path :d="paths[name]" />
  </svg>
</template>
