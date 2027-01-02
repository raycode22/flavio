<script setup lang="ts">
import {
  clearing,
  inspectOffline,
  online,
  installAvailable,
  offlineMissing,
  offlineNotice,
  offlineProgress,
  offlineState,
  offlineTotal,
  prepareOffline,
  requestInstall,
  storageEstimate,
} from './offline'
import FluentIcon from './FluentIcon.vue'
import { onMounted } from 'vue'
import { clearData, theme } from './theme'
onMounted(inspectOffline)
</script>

<template>
  <article class="info reading grid grid-cols-1 gap-4">
    <RouterLink to="/"><FluentIcon name="arrow-left" />Back to catalog</RouterLink>
    <template v-if="$route.name === 'privacy'">
      <h1><FluentIcon name="shield-lock" />Privacy &amp; data</h1>
      <p>Catalog searches stay in this page’s memory and reset when you leave the catalog. No accounts, uploads, ads or analytics. All tools run in this browser. Flavio discards your text when you reset or leave the tool.</p>
      <p>The host receives page and asset requests, including your IP address, path and browser metadata. Your browser and operating system may keep their own records.</p>
      <section class="panel">
        <h2><FluentIcon name="dark-theme" />Local preferences</h2>
        <p>Current theme: {{ theme }}. Choosing Light or Dark saves only that choice in this browser’s local storage when available. System removes it and follows your device.</p>
        <p>Resetting preferences removes only the theme. Clearing all also stops active jobs and removes offline access. Unsaved text stays in open tools until reset or exit. Neither action erases browser history, HTTP cache, downloads, clipboard or host logs.</p>
        <div class="flex flex-wrap gap-3">
          <button @click="clearData(false)"><FluentIcon name="arrow-reset" />Reset preferences</button>
          <button :disabled="clearing" @click="clearData(true)"><FluentIcon name="delete" />Clear all Flavio data</button>
        </div>
      </section>
      <section class="panel">
        <h2><FluentIcon name="arrow-download" />Offline access</h2>
        <p>Prepare online to download the app and all tools, not your inputs or results. Browser storage can be evicted. Reconnect to repair it. Clearing removes offline access; save your work before closing tabs.</p>
        <div class="flex flex-wrap gap-3">
          <button class="primary" v-if="offlineState !== 'unavailable'" :disabled="clearing || offlineState === 'preparing'" @click="prepareOffline"><FluentIcon :name="offlineState === 'ready' ? 'arrow-clockwise' : 'arrow-download'" />{{ offlineState === 'ready' ? 'Check for updates' : 'Prepare offline access' }}</button>
        </div>
        <p aria-live="polite">Browser reports: {{ online ? 'online' : 'offline' }}.</p>
        <p aria-live="polite">Offline status: {{ offlineState }}<template v-if="offlineTotal"> ({{ offlineProgress }}/{{ offlineTotal }} resources verified)</template>.</p>
        <p v-if="offlineMissing.length">Missing or changed resources: {{ offlineMissing.join(', ') }}. Prepare again online.</p>
        <p v-if="storageEstimate">{{ storageEstimate }}</p>
        <p v-if="offlineNotice" aria-live="polite">{{ offlineNotice }}</p>
      </section>
      <section class="panel">
        <h2><FluentIcon name="desktop-arrow-down" />Optional installation</h2>
        <p>Use Install app in your browser menu or Share → Add to Home Screen on iPhone or iPad, if offered. You can keep using this browser. Installation alone does not prepare offline access.</p>
        <button v-if="installAvailable" @click="requestInstall"><FluentIcon name="desktop-arrow-down" />Install Flavio</button>
      </section>
    </template>
    <template v-else>
      <h1>Page not found</h1>
      <p>This address does not match a page in the catalog.</p>
    </template>
  </article>
</template>
