<template>
  <div ref="root" class="ms">
    <button type="button" class="input ms-btn" :class="{ on: modelValue.length }" :aria-expanded="open" @click="open = !open">
      {{ label }}<span v-if="modelValue.length" class="ms-count">{{ modelValue.length }}</span>
      <span class="ms-caret" aria-hidden="true">▾</span>
    </button>
    <div v-if="open" class="ms-pop card" role="listbox" :aria-label="label">
      <label v-for="o in options" :key="o.id" class="ms-opt small">
        <input type="checkbox" :checked="modelValue.includes(o.id)" @change="toggle(o.id)" />
        <span v-if="o.color" class="dot" :style="{ background: o.color }" />
        {{ o.label }}
      </label>
      <button v-if="modelValue.length" type="button" class="ms-clear tiny" @click="$emit('update:modelValue', [])">{{ L('Clear') }}</button>
    </div>
  </div>
</template>

<script setup>
import { L } from '../lib/i18n.js'
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  label: { type: String, required: true },
  options: { type: Array, required: true }, // [{ id, label, color? }]
  modelValue: { type: Array, required: true },
})
const emit = defineEmits(['update:modelValue'])
const open = ref(false)
const root = ref(null)

const toggle = (id) => {
  const v = props.modelValue.includes(id) ? props.modelValue.filter((x) => x !== id) : [...props.modelValue, id]
  emit('update:modelValue', v)
}
const outside = (e) => { if (root.value && !root.value.contains(e.target)) open.value = false }
const esc = (e) => { if (e.key === 'Escape') open.value = false }
onMounted(() => { document.addEventListener('mousedown', outside); document.addEventListener('keydown', esc) })
onBeforeUnmount(() => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', esc) })
</script>

<style scoped>
.ms { position: relative; }
.ms-btn { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap; }
.ms-btn.on { border-color: var(--accent); color: var(--accent); }
.ms-count { background: var(--accent); color: #fff; border-radius: 9px; font-size: 0.72rem; font-weight: 700; padding: 0 6px; line-height: 1.5; }
.ms-caret { font-size: 0.7rem; opacity: 0.6; }
.ms-pop { position: absolute; z-index: 20; top: calc(100% + 4px); left: 0; min-width: 240px; padding: 6px; display: grid; gap: 1px; box-shadow: var(--shadow-lg); }
.ms-opt { display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 6px; cursor: pointer; white-space: nowrap; }
.ms-opt:hover { background: var(--surface-2); }
.ms-clear { justify-self: start; margin: 4px 8px 2px; background: none; border: none; color: var(--accent); cursor: pointer; padding: 0; }
</style>
