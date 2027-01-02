<script setup lang="ts">
import { inject, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { categories, categoryLabels, type Category } from './catalog'
import FluentIcon from './FluentIcon.vue'
import { changeTheme, notice, theme, type Theme } from './theme'
import { updateAvailable } from './offline'

const failedTool = inject('failedTool', ref(''))
const route = useRoute()
const router = useRouter()
const open = ref(false)
const menu = ref<HTMLButtonElement>()
const main = ref<HTMLElement>()
const category = ref<Category>('All')
const filtersOpen = ref(false)
const filterButton = ref<HTMLButtonElement>()

function closeFilters() {
  if (!filtersOpen.value) return
  filtersOpen.value = false
  filterButton.value?.focus()
}

watch(() => route.fullPath, () => {
  open.value = false
  filtersOpen.value = false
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
  closeFilters()
  if (route.path !== '/') void router.push('/')
}
</script>

<template>
  <a class="skip" href="#main" @click.prevent="skipToContent">Skip to content</a>
  <header @keydown.esc="closeMenu">
    <div class="wrap bar flex flex-wrap items-center">
      <RouterLink to="/" class="brand flex items-center gap-2" @click="closeMenu"><img src="/flavio.svg" alt="" width="36" height="36">Flavio</RouterLink>
      <button ref="menu" class="menu" aria-controls="primary" :aria-expanded="open" @click="open = !open; filtersOpen = false">
        <FluentIcon :name="open ? 'dismiss' : 'navigation'" />{{ open ? 'Close' : 'Menu' }}
      </button>
      <nav id="primary" :class="{ open }" aria-label="Main">
        <RouterLink to="/" @click="closeMenu"><FluentIcon name="apps" />Catalog</RouterLink>
        <RouterLink to="/privacy" @click="closeMenu"><FluentIcon name="shield-lock" />Privacy &amp; data</RouterLink>
      </nav>
      <label class="theme flex items-center gap-2">
        <FluentIcon :name="theme === 'system' ? 'dark-theme' : theme === 'light' ? 'weather-sunny' : 'weather-moon'" />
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
    <aside aria-label="Browse tools" :class="{ secondary: route.path !== '/' }" @keydown.esc="closeFilters">
      <button ref="filterButton" class="filter-toggle" aria-controls="categories" :aria-expanded="filtersOpen" @click="filtersOpen = !filtersOpen; open = false">
        <FluentIcon name="filter" />Categories: {{ categoryLabels[category] }}<FluentIcon name="chevron-down" />
      </button>
      <div id="categories" class="categories" :class="{ open: filtersOpen }" role="group" aria-label="Categories">
        <p class="eyebrow">Categories</p>
        <button v-for="section in categories" :key="section.name" :aria-pressed="route.path === '/' && category === section.name" @click="browse(section.name)">
          <FluentIcon :name="section.icon" />
          {{ section.label }}
          <span class="count" aria-hidden="true">{{ section.count }}</span>
        </button>
      </div>
      <div class="local-note">
        <strong><FluentIcon name="shield-checkmark" />On this device</strong>
        <p>Your text stays in this browser. No uploads or tracking.</p>
      </div>
    </aside>
    <main id="main" ref="main" tabindex="-1">
      <p v-if="failedTool" role="alert" class="info">
        This tool could not load. Check your connection or repair offline access in Privacy &amp; data.
        Save any work before reloading.
        <a :href="failedTool">Retry with a fresh page</a> or choose another tool.
        <button @click="failedTool = ''"><FluentIcon name="dismiss" />Dismiss</button>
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
