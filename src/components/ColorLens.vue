<template>
  <div class="lens">
    <div class="lens-row">
      <span class="lbl tiny muted">Highlight topic</span>
      <button v-for="f in used" :key="f.id" class="chip" :class="{ active: lens.flagships.includes(f.id) }" @click="toggleLens(f.id)">
        <span v-if="lensColor(f.id)" class="dot" :style="{ background: lensColor(f.id) }" />{{ t(f.name) }}
      </button>
      <button v-if="lens.flagships.length" class="clear tiny" @click="clearLens">Clear</button>
    </div>
    <div class="legend">
      <template v-if="!lens.flagships.length">
        <span class="tiny muted">Colour = programme:</span>
        <span v-for="g in programmeGroups" :key="g.id"><span class="dot" :style="{ background: programmeColor(g.id) }" />{{ g.short }}</span>
      </template>
      <template v-else>
        <span class="tiny muted">Coloured = project touches the selected topic (a project touching several gets the colour of the first one selected); grey = does not.<template v-if="lens.flagships.length > LENS_SHADES"> Topics after the {{ LENS_SHADES }}rd share the lightest shade.</template></span>
      </template>
      <slot />
    </div>
  </div>
</template>

<script setup>
import { lens, toggleLens, clearLens, lensColor, LENS_SHADES } from '../lib/lens.js'
import { usedFlagships, programmeGroups, programmeColor, t } from '../lib/data.js'
const used = usedFlagships()
</script>

<style scoped>
.lens { display: grid; gap: 8px; margin-bottom: 12px; }
.lens-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.lbl { margin-right: 4px; }
.clear { background: none; border: none; color: var(--accent); cursor: pointer; }
</style>
