<template>
  <div v-if="tooltip.visible" class="viz-tooltip" :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }" role="tooltip">
    <div class="tt-title">
      <span v-if="tooltip.color" class="dot" :style="{ background: tooltip.color }" />
      {{ tooltip.title }}
    </div>
    <div v-for="(l, i) in tooltip.lines" :key="i" class="tt-sub">{{ l }}</div>
  </div>
</template>

<script setup>
import { tooltip } from '../lib/tooltip.js'
</script>

<style scoped>
.tt-title { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
</style>
