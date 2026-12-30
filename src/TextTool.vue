<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import type { Tool } from './catalog'
import type { useTextTool } from './textTool'

const props = defineProps<{
  tool: Extract<Tool, { availability: 'Available' }>
  state: ReturnType<typeof useTextTool>
  action: string
  withoutSource?: boolean
}>()
const emit = defineEmits<{ run: [] }>()
const { source, result, preview, truncated, extension, error, status, edit, copy, download, reset } = props.state
const input = ref<HTMLTextAreaElement>()
const runButton = ref<HTMLButtonElement>()

function focusStart() {
  (input.value ?? runButton.value)?.focus()
}

watch(error, message => {
  if (message) focusStart()
}, { flush: 'post' })

// Also clear a document parked in the browser's back/forward cache.
window.addEventListener('pagehide', reset)
onUnmounted(() => {
  window.removeEventListener('pagehide', reset)
  reset()
})

function submit() {
  emit('run')
  if (error.value) focusStart()
}
</script>

<template>
  <article class="info grid grid-cols-1 gap-4">
    <RouterLink to="/">← Back to catalog</RouterLink>
    <h1>{{ tool.name }}</h1>
    <p><slot name="instructions" /> Processing runs locally in your browser. Flavio doesn’t save your text.</p>
    <div v-if="!withoutSource" class="grid grid-cols-1 gap-2">
      <label for="source" class="font-bold">Source text</label>
      <textarea id="source" ref="input" :value="source" rows="5" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
        :aria-invalid="!!error" :aria-describedby="error ? 'source-error' : undefined" @input="edit(($event.target as HTMLTextAreaElement).value)" />
      <p id="source-error" role="alert" class="font-semibold">{{ error }}</p>
    </div>
    <slot />
    <button ref="runButton" class="primary justify-self-start" :aria-describedby="withoutSource && error ? 'generation-error' : undefined" @click="submit">{{ action }}</button>
    <p v-if="withoutSource" id="generation-error" role="alert" class="font-semibold">{{ error }}</p>
    <div class="grid grid-cols-1 gap-2">
      <label for="result" class="font-bold">Result</label>
      <p v-if="truncated" id="preview-note">Partial preview. Copy and Download use the full result.</p>
      <textarea id="result" :aria-describedby="truncated ? 'preview-note' : undefined" :value="preview" :rows="withoutSource ? 2 : 5" readonly autocomplete="off" spellcheck="false" />
      <div class="flex flex-wrap gap-3">
        <button :disabled="!result" @click="copy">Copy</button>
        <button :disabled="!result" @click="download">Download {{ extension }}</button>
      </div>
      <p role="status" class="min-h-7">{{ status }}</p>
    </div>
    <button class="justify-self-start" @click="reset(); focusStart()">Reset</button>
  </article>
</template>

<style scoped>
textarea { width: 100%; min-width: 0; padding: .75rem; background: var(--panel); border: 1px solid var(--control); border-radius: .625rem; }
textarea[aria-invalid='true'] { border: 2px solid var(--ink); }
.primary { background: var(--selected); color: var(--on-selected); border-color: var(--selected); }
.primary:hover { color: var(--on-selected); text-decoration: underline; }
button:disabled { cursor: not-allowed; background: var(--paper); color: var(--muted); border-color: var(--line); }
</style>
