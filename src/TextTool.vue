<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import type { Tool } from './catalog'
import FluentIcon from './FluentIcon.vue'
import type { useTextTool } from './textTool'

const props = defineProps<{
  tool: Extract<Tool, { availability: 'Available' }>
  state: ReturnType<typeof useTextTool>
  action: string
  withoutSource?: boolean
  decimal?: boolean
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
  <article class="info grid grid-cols-1 gap-4" :class="`group-${tool.category}`">
    <RouterLink to="/"><FluentIcon name="arrow-left" />Back to catalog</RouterLink>
    <h1><span class="mark"><FluentIcon :name="tool.mark" /></span>{{ tool.name }}</h1>
    <p><slot name="instructions" /></p>
    <div class="editors" :class="{ single: withoutSource }">
      <div class="editor panel">
        <template v-if="!withoutSource">
          <label for="source" class="font-semibold">{{ decimal ? 'Length' : 'Source text' }}</label>
          <textarea id="source" ref="input" :value="source" :rows="decimal ? 2 : 7" :inputmode="decimal ? 'decimal' : 'text'"
            autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
            :aria-invalid="!!error" :aria-describedby="error ? 'source-error' : undefined" @input="edit(($event.target as HTMLTextAreaElement).value)" />
          <p id="source-error" role="alert" class="font-semibold">{{ error }}</p>
        </template>
        <slot />
        <button ref="runButton" class="primary" :aria-describedby="withoutSource && error ? 'generation-error' : undefined" @click="submit">
          <FluentIcon :name="action === 'Cancel' ? 'dismiss' : tool.mark" />{{ action }}
        </button>
        <p v-if="withoutSource" id="generation-error" role="alert" class="font-semibold">{{ error }}</p>
      </div>
      <div class="editor panel">
        <slot name="output">
          <label for="result" class="font-semibold">Result</label>
          <p v-if="truncated" id="preview-note">Partial preview. Copy and Download use the full result.</p>
          <textarea id="result" :aria-describedby="truncated ? 'preview-note' : undefined" :value="preview" :rows="withoutSource || decimal ? 2 : 7" readonly autocomplete="off" spellcheck="false" />
          <div class="flex flex-wrap gap-3">
            <button :disabled="!result" @click="copy"><FluentIcon name="copy" />Copy</button>
            <button :disabled="!result" @click="download"><FluentIcon name="arrow-download" />Download {{ extension }}</button>
          </div>
        </slot>
        <p role="status">{{ status }}</p>
      </div>
    </div>
    <div class="flex items-center justify-between flex-wrap gap-3">
      <p class="flex items-center gap-2 text-sm"><FluentIcon name="lock-closed" />Processing runs locally in your browser. Flavio doesn’t save your text.</p>
      <button @click="reset(); focusStart()"><FluentIcon name="arrow-reset" />Reset</button>
    </div>
  </article>
</template>

<style scoped>
.editors { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 23rem), 1fr)); }
.editors.single { grid-template-columns: minmax(0, 1fr); max-width: 40rem; }
.editor { display: flex; flex-direction: column; align-items: flex-start; gap: .75rem; min-width: 0; }
.editor > * { max-width: 100%; }
textarea { width: 100%; min-width: 0; padding: .75rem; background: var(--panel); border: 1px solid var(--control); border-radius: .375rem; }
textarea[readonly] { background: var(--paper); }
textarea[aria-invalid='true'] { border: 2px solid var(--error); }
p:empty { margin-block: -.375rem; }
</style>
