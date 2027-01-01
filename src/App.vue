<script setup lang="ts">
import { inject, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { categories, type Category } from './catalog'
import { changeTheme, notice, theme, type Theme } from './theme'
import { updateAvailable } from './offline'

const failedTool = inject('failedTool', ref(''))
const route = useRoute()
const router = useRouter()
const open = ref(false)
const menu = ref<HTMLButtonElement>()
const main = ref<HTMLElement>()
const category = ref<Category>('All')

watch(() => route.fullPath, () => {
  open.value = false
  if (route.path !== '/') resetCategory()
})
function skipToContent() {
  main.value?.focus({ preventScroll: true })
  main.value?.scrollIntoView({ block: 'start' })
}
function closeMenu() {
  if (!open.value) return
  open.value = false
  menu.value?.focus()
}
function resetCategory() {
  category.value = 'All'
}
function browse(name: Category) {
  open.value = false
  category.value = name
  if (route.path !== '/') void router.push('/')
}
</script>

<template>
  <a class="skip" href="#main" @click.prevent="skipToContent">Skip to content</a>
  <header @keydown.esc="closeMenu">
    <div class="wrap bar flex flex-wrap items-center">
      <RouterLink to="/" class="brand flex items-center gap-2" @click="closeMenu"><img src="/flavio.svg" alt="" width="36" height="36">Flavio</RouterLink>
      <button ref="menu" class="menu" aria-controls="primary" :aria-expanded="open" @click="open = !open">{{ open ? 'Close' : 'Menu' }}</button>
      <nav id="primary" :class="{ open }" aria-label="Main">
        <RouterLink to="/" @click="closeMenu">Catalog</RouterLink>
        <RouterLink to="/privacy" @click="closeMenu">Privacy &amp; data</RouterLink>
      </nav>
      <label class="theme flex items-center gap-2">
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 2a8 8 0 0 0 0 16Z" fill="currentColor"/></svg>
        <span class="sr-only" id="theme-note">Light and Dark are saved locally when available.</span>
        <select aria-label="Theme" aria-describedby="theme-note" :value="theme" @change="changeTheme(($event.target as HTMLSelectElement).value as Theme)">
          <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
        </select>
      </label>
    </div>
  </header>
  <p class="wrap feedback" role="status" aria-label="Preferences">{{ notice }}</p>
  <p class="wrap feedback" aria-live="polite"><template v-if="updateAvailable">Update available. Keep working or save your results, close all Flavio tabs and windows, then reopen to use the update.</template></p>
  <div class="wrap workspace flex-1">
    <aside aria-label="Browse tools" :class="{ secondary: route.path !== '/' }">
      <div class="categories" role="group" aria-label="Categories">
        <p class="eyebrow">Categories</p>
        <button v-for="section in categories" :key="section.name" :aria-pressed="route.path === '/' && category === section.name" @click="browse(section.name)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
            <path v-if="section.name === 'Text'" d="M4 8V5h16v3M12 5v14m-4 0h8"/>
            <path v-else-if="section.name === 'Developer'" d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>
            <path v-else d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>
          </svg>
          {{ section.label }}
          <span class="count" aria-hidden="true">{{ section.count }}</span>
        </button>
      </div>
      <div class="local-note">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 12l3 3 5-6"/></svg>
        <strong>Private by design</strong>
        <p>Search stays in your browser. No accounts or tracking.</p>
      </div>
    </aside>
    <main id="main" ref="main" tabindex="-1">
      <p v-if="failedTool" role="alert" class="info">
        This tool could not load. Check your connection or repair offline access in Privacy &amp; data.
        Save any work before reloading.
        <a :href="failedTool">Retry with a fresh page</a> or choose another tool.
        <button @click="failedTool = ''">Dismiss</button>
      </p>
      <RouterView v-slot="{ Component }">
        <component :is="Component" :key="route.path" v-bind="route.path === '/' ? { category, onResetCategory: resetCategory } : {}" />
      </RouterView>
    </main>
  </div>
  <footer>
    <div class="wrap flex flex-wrap justify-between items-center gap-4">
      <span>Flavio · Development preview</span>
      <nav aria-label="Footer" class="flex flex-wrap gap-5">
        <RouterLink to="/">Catalog</RouterLink><RouterLink to="/privacy">Privacy &amp; data</RouterLink>
      </nav>
    </div>
  </footer>
</template>
