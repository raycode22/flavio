<script setup lang="ts">
import { computed, ref } from 'vue'
import { categories, categoryLabels, filterTools, type Category } from './catalog'

const query = ref('')
const props = defineProps<{ category: Category }>()
const emit = defineEmits<{ resetCategory: [] }>()
const search = ref<HTMLInputElement>()
const results = computed(() => filterTools(query.value, props.category))
const emptyCategory = computed(() => categories.some(section => section.name === props.category && !section.count))
function reset() {
  query.value = ''
  emit('resetCategory')
  search.value?.focus()
}
</script>

<template>
  <section class="intro">
    <div class="intro-line">
      <div>
        <h1>Everyday tools<span>.</span></h1>
        <p>Convert case, format text, validate JSON, convert Base64 text and URL components, or generate a UUID.</p>
      </div>
      <svg class="motif" viewBox="0 0 188 80" aria-hidden="true">
        <circle cx="43" cy="49" r="26" fill="var(--sun)"/>
        <path d="M64 75V42a34 34 0 0 1 68 0v33h-23V42a11 11 0 0 0-22 0v33z" fill="currentColor"/>
        <path d="M152 12v38m-19-19h38m-32-13 26 26m0-26-26 26" stroke="var(--spark)" stroke-width="8"/>
        <circle cx="165" cy="67" r="7" fill="currentColor"/>
      </svg>
    </div>
    <label class="search flex items-center gap-3">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <span class="sr-only">Search tools</span>
      <input ref="search" v-model="query" type="search" placeholder="Search tools or keywords" autocomplete="off" spellcheck="false" autocapitalize="off" class="min-w-0 flex-1">
    </label>
  </section>
  <div class="results flex flex-wrap items-baseline justify-between gap-2">
    <h2>{{ categoryLabels[category] }}</h2>
    <p role="status">
      {{ results.length }} {{ results.length === 1 ? 'tool' : 'tools' }}
      <span v-if="emptyCategory" class="sr-only">No tools available yet in {{ categoryLabels[category] }}.</span>
    </p>
  </div>
  <ul v-if="results.length" class="tools grid gap-4">
    <li v-for="tool in results" :key="tool.id" :class="{ 'text-tool': tool.category === 'Text' }">
      <RouterLink :to="tool.route" class="card">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="mark" aria-hidden="true">{{ tool.mark }}</span>
          <span class="badge">{{ tool.availability }}</span>
        </div>
        <h3>{{ tool.name }}</h3>
        <p>{{ tool.description }}</p>
        <div class="category flex items-center justify-between"><span>{{ categoryLabels[tool.category] }}</span><span aria-hidden="true">→</span></div>
      </RouterLink>
    </li>
  </ul>
  <div v-else class="empty text-center">
    <h3>{{ emptyCategory ? 'No tools available yet' : 'No matching tools' }}</h3>
    <button class="mt-4" @click="reset">Clear search and filters</button>
  </div>
</template>
