<script setup lang="ts">
import { computed, ref } from 'vue'
import FluentIcon from './FluentIcon.vue'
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
    <div>
      <h1>Tool catalog</h1>
      <p>Choose a tool. Your work stays on this device.</p>
    </div>
    <label class="search flex items-center gap-3">
      <FluentIcon name="search" />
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
    <li v-for="tool in results" :key="tool.id">
      <RouterLink :to="tool.route" class="card" :class="`group-${tool.category}`">
        <span class="mark"><FluentIcon :name="tool.mark" /></span>
        <div>
          <span :class="{ 'sr-only': tool.availability === 'Available' }">{{ tool.availability }}</span>
          <span class="category">{{ categoryLabels[tool.category] }}</span>
          <h3>{{ tool.name }}</h3>
          <p>{{ tool.description }}</p>
        </div>
        <FluentIcon class="forward" name="chevron-right" />
      </RouterLink>
    </li>
  </ul>
  <div v-else class="empty text-center">
    <FluentIcon name="search-info" />
    <h3>{{ emptyCategory ? 'No tools available yet' : 'No matching tools' }}</h3>
    <p>{{ emptyCategory ? 'Choose another category to see available tools.' : 'Try a shorter search or a different category.' }}</p>
    <button class="mt-4" @click="reset"><FluentIcon name="arrow-reset" />Clear search and filters</button>
  </div>
</template>
