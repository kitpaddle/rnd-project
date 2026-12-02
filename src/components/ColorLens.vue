<template>
  <div class="lens">
    <div class="legend">
      <span class="tiny muted">Colour = theme:</span>
      <span v-for="th in themes" :key="th.id"><span class="dot" :style="{ background: themeColor(th.id) }" />{{ t(th.name) }}</span>
      <slot />
    </div>
    <div class="lens-row">
      <span class="lbl tiny muted">Highlight topic</span>
      <button v-for="f in used" :key="f.id" class="chip" :class="{ active: lens.flagships.includes(f.id) }" @click="toggleLens(f.id)">{{ t(f.name) }}</button>
      <button v-if="lens.flagships.length" class="clear tiny" @click="clearLens">Clear</button>
    </div>
    <div v-if="lens.flagships.length" class="tiny muted">Grey = the project does not touch any of the selected topics.</div>
  </div>
</template>

<script setup>
import { lens, toggleLens, clearLens } from '../lib/lens.js'
import { usedFlagships, themes, themeColor, t } from '../lib/data.js'
const used = usedFlagships()
</script>

<style scoped>
.lens { display: grid; gap: 8px; margin-bottom: 12px; }
.lens-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.lbl { margin-right: 4px; }
.clear { background: none; border: none; color: var(--accent); cursor: pointer; }
</style>
