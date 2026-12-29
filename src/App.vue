<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { changeTheme, notice, theme, type Theme } from './theme'

const route = useRoute()
const open = ref(false)
const menu = ref<HTMLButtonElement>()
const main = ref<HTMLElement>()
watch(() => route.fullPath, () => { open.value = false })
function closeMenu() {
  if (!open.value) return
  open.value = false
  menu.value?.focus()
}
</script>

<template>
  <a class="skip" href="#main" @click.prevent="main?.focus()">Skip to content</a>
  <header @keydown.esc="closeMenu">
    <div class="wrap bar flex flex-wrap items-center gap-4">
      <RouterLink to="/" class="brand flex items-center gap-2"><img src="/civit.svg" alt="" width="36" height="36">Civit</RouterLink>
      <button ref="menu" class="menu" aria-controls="primary" :aria-expanded="open" @click="open = !open">{{ open ? 'Close' : 'Menu' }}</button>
      <nav id="primary" :class="{ open }" aria-label="Main">
        <RouterLink to="/" @click="closeMenu">Catalog</RouterLink>
        <RouterLink to="/privacy" @click="closeMenu">Privacy &amp; data</RouterLink>
      </nav>
      <label class="theme flex items-center gap-2">Theme
        <span id="theme-note" class="sr-only">Light and Dark are saved locally when available.</span>
        <select aria-label="Theme" aria-describedby="theme-note" :value="theme" @change="changeTheme(($event.target as HTMLSelectElement).value as Theme)">
          <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
        </select>
      </label>
    </div>
  </header>
  <p class="wrap feedback" role="status" aria-label="Preferences">{{ notice }}</p>
  <main id="main" ref="main" class="wrap flex-1" tabindex="-1">
    <RouterView :key="route.path" />
  </main>
  <footer>
    <div class="wrap flex flex-wrap justify-between items-center gap-4">
      <span>Civit · Foundation preview</span>
      <nav aria-label="Footer" class="flex flex-wrap gap-5">
        <RouterLink to="/">Catalog</RouterLink><RouterLink to="/privacy">Privacy &amp; data</RouterLink>
      </nav>
    </div>
  </footer>
</template>
