<template>
  <header class="phead">
    <div class="phead-text">
      <h1>{{ title }}</h1>
      <p v-if="$slots.default" class="phead-lead"><slot /></p>
    </div>
    <div v-if="stats?.length" class="phead-stats small">
      <span v-for="s in stats" :key="s.label" :title="s.title"><strong>{{ s.num }}</strong> {{ s.label }}</span>
    </div>
  </header>
</template>

<script setup>
// Page title + intro on the left, a compact list of key figures on the right.
defineProps({
  title: { type: String, required: true },
  stats: { type: Array, default: () => [] }, // [{ num, label, title? }]
})
</script>

<style scoped>
.phead { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px 40px; align-items: center; margin-bottom: 18px; }
.phead-lead { color: var(--text-2); margin: 6px 0 0; max-width: 780px; }
.phead-stats { display: grid; gap: 3px; color: var(--text-2); padding-left: 20px; border-left: 2px solid var(--border); white-space: nowrap; }
.phead-stats strong { color: var(--text); font-weight: 700; display: inline-block; min-width: 74px; }
@media (max-width: 820px) {
  .phead { grid-template-columns: 1fr; }
  .phead-stats { display: flex; flex-wrap: wrap; gap: 4px 18px; padding-left: 0; border-left: none; white-space: normal; }
  .phead-stats strong { min-width: 0; }
}
</style>
