<template>
  <div class="lens">
    <div class="lens-row">
      <span class="lbl tiny muted">Colour = theme · click to highlight</span>
      <button v-for="th in themes" :key="th.id" class="chip" :class="{ active: lens.themes.includes(th.id), faded: lens.themes.length && !lens.themes.includes(th.id) }"
        :aria-pressed="lens.themes.includes(th.id)" @click="toggleLens(th.id)">
        <span class="dot" :style="{ background: themeColor(th.id) }" />{{ t(th.name) }}
      </button>
      <button v-if="lens.themes.length" class="clear tiny" @click="clearLens">Clear</button>
    </div>
    <div v-if="$slots.default" class="legend"><slot /></div>
  </div>
</template>

<script setup>
import { lens, toggleLens, clearLens } from '../lib/lens.js'
import { themes, themeColor, t } from '../lib/data.js'
</script>

<style scoped>
.lens { display: grid; gap: 8px; margin-bottom: 12px; }
.lens-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.lbl { margin-right: 4px; }
.chip.faded { opacity: 0.55; }
.chip.faded .dot { background: var(--off) !important; }
.clear { background: none; border: none; color: var(--accent); cursor: pointer; }
</style>
