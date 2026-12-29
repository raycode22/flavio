<script setup lang="ts">
import { computed, ref } from 'vue'
import { categories, filterTools, type Category, type tools } from './catalog'

const query = ref('')
const category = ref<Category>('All')
const search = ref<HTMLInputElement>()
const results = computed(() => filterTools(query.value, category.value))
const marks: Record<typeof tools[number]['id'], string> = {
  TXT1: 'Aa', TXT2: '¶', DEV1: '{ }', DEV2: '64', DEV3: '%', DEV4: '#',
}
function reset() {
  query.value = ''
  category.value = 'All'
  search.value?.focus()
}
</script>

<template>
  <section class="intro">
    <p class="eyebrow">Catalog preview</p>
    <h1>Everyday tools<span>.</span></h1>
    <p>Explore what’s coming to Civit. Search stays in your browser.</p>
    <label class="search flex items-center gap-3">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <span class="sr-only">Search upcoming tools</span>
      <input ref="search" v-model="query" type="search" placeholder="Search by name or keyword" autocomplete="off" spellcheck="false" autocapitalize="off" class="min-w-0 flex-1">
    </label>
  </section>
  <div class="filters flex flex-wrap items-center justify-between gap-4">
    <div role="group" aria-label="Categories" class="flex flex-wrap gap-2">
      <button v-for="item in categories" :key="item" :aria-pressed="category === item" @click="category = item">{{ item }}</button>
    </div>
    <p role="status">{{ results.length }} upcoming {{ results.length === 1 ? 'tool' : 'tools' }}</p>
  </div>
  <ul v-if="results.length" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
    <li v-for="tool in results" :key="tool.id" :class="{ 'text-tool': tool.category === 'Text' }">
      <RouterLink :to="tool.route" class="card">
        <div class="flex items-center justify-between gap-2">
          <span class="mark" aria-hidden="true">{{ marks[tool.id] }}</span>
          <span class="badge">{{ tool.availability }}</span>
        </div>
        <h2>{{ tool.name }}</h2>
        <p>{{ tool.description }}</p>
        <div class="category flex items-center justify-between"><span>{{ tool.category }}</span><span aria-hidden="true">→</span></div>
      </RouterLink>
    </li>
  </ul>
  <div v-else class="empty text-center">
    <h2>No matching tools</h2>
    <button class="mt-4" @click="reset">Clear search and filters</button>
  </div>
</template>
