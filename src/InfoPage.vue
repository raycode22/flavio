<script setup lang="ts">
import type { Tool } from './catalog'
import { clearData, theme } from './theme'

defineProps<{ tool?: Tool }>()
</script>

<template>
  <article class="info grid gap-5">
    <RouterLink to="/">← Back to catalog</RouterLink>
    <template v-if="tool">
      <p class="eyebrow">{{ tool.category }} · {{ tool.availability }}</p>
      <h1>{{ tool.name }}</h1>
      <p>{{ tool.description }}</p>
      <p>This tool is not available in the preview.</p>
    </template>
    <template v-else-if="$route.name === 'privacy'">
      <h1>Privacy &amp; data</h1>
      <p>Catalog searches stay in this page’s memory and reset when you leave the catalog. No accounts, uploads, ads or analytics. Tools are not yet available.</p>
      <p>The host receives page and asset requests, including your IP address, path and browser metadata. Your browser and operating system may keep their own records.</p>
      <h2>Local preferences</h2>
      <p>Current theme: {{ theme }}. Choosing Light or Dark saves only that choice in this browser’s local storage when available. System removes it and follows your device.</p>
      <p>Both actions below currently remove only the theme. They do not erase browser history, HTTP cache, downloads, clipboard or host logs. Offline access is not available.</p>
      <div class="flex flex-wrap gap-3">
        <button @click="clearData(false)">Reset preferences</button>
        <button @click="clearData(true)">Clear all Flavio data</button>
      </div>
    </template>
    <template v-else>
      <h1>Page not found</h1>
      <p>This address does not match a page in the catalog.</p>
    </template>
  </article>
</template>
