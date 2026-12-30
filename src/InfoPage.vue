<script setup lang="ts">
import { clearData, theme } from './theme'
</script>

<template>
  <article class="info grid gap-5">
    <RouterLink to="/">← Back to catalog</RouterLink>
    <template v-if="$route.name === 'privacy'">
      <h1>Privacy &amp; data</h1>
      <p>Catalog searches stay in this page’s memory and reset when you leave the catalog. No accounts, uploads, ads or analytics. Text processing runs in this browser. Flavio discards your text when you reset or leave the tool.</p>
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
