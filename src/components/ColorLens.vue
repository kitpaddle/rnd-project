<template>
  <div class="lens">
    <div class="lens-row">
      <MultiSelect :model-value="lens.themes" :label="L('Highlight theme')" :options="themeOptions" @update:model-value="set" />
      <button v-for="id in lens.themes" :key="id" class="chip active" :title="L('Remove')" @click="toggleLens(id)">
        <span class="dot" :style="{ background: themeColor(id) }" />{{ shortName(id) }} ×
      </button>
      <button v-if="lens.themes.length" class="clear tiny" @click="clearLens">{{ L('Clear') }}</button>
      <span class="lbl tiny muted">{{ L('Colour = theme') }}</span>
      <div v-if="$slots.default" class="legend"><slot /></div>
    </div>
  </div>
</template>

<script setup>
import { L } from '../lib/i18n.js'
import MultiSelect from './MultiSelect.vue'
import { lens, toggleLens, clearLens } from '../lib/lens.js'
import { themes, themeById, themeColor, t } from '../lib/data.js'

const themeOptions = themes.map((th) => ({ id: th.id, label: t(th.name), color: themeColor(th.id) }))
const shortName = (id) => t(themeById[id].short) || t(themeById[id].name)
const set = (v) => lens.themes.splice(0, lens.themes.length, ...v)
</script>

<style scoped>
.lens { margin-bottom: 12px; }
.lens-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.lbl { margin-left: auto; }
.legend { display: inline-flex; gap: 14px; align-items: center; }
.lens.inline { margin-bottom: 0; flex: 1 1 auto; }
.clear { background: none; border: none; color: var(--accent); cursor: pointer; }
</style>
