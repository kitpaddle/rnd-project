<template>
  <section class="card regtl" :aria-label="L('From research to regulation over time')">
    <component :is="s.href ? 'a' : 'div'" v-for="s in steps" :key="s.key" class="step" :class="{ now: s.now }" :href="s.href">
      <div class="when tiny">{{ s.when }}<span v-if="s.now" class="nowtag">{{ L('in force') }}</span></div>
      <strong class="what small">{{ L(s.what) }}</strong>
      <span class="note tiny muted">{{ L(s.note) }}</span>
    </component>
  </section>
</template>

<script setup>
// Chronology of the European ATM deployment framework: research → plan → regulation.
// anchors: optional { cp1, sdos, cp2 } hrefs on the hosting page.
import { computed } from 'vue'
import { L } from '../lib/i18n.js'

const props = defineProps({ anchors: { type: Object, default: () => ({}) } })
const steps = computed(() => [
  { key: 'pcp', when: '2014', what: 'Pilot Common Project', note: 'First mandatory deployment package, based on SESAR 1 research (2008–2016).' },
  { key: 's2020', when: '2016–2023', what: 'SESAR 2020', note: 'Refined the CP1 functionalities and built the next steps – most of LFV\'s EU projects.' },
  { key: 'cp1', when: '2021', what: 'Common Project 1', note: 'Replaced the PCP. Deadlines 2022–2027; Stockholm-Arlanda in scope.', now: true, href: props.anchors.cp1 },
  { key: 'mp', when: '2025', what: 'Master Plan with ten SDOs', note: 'What to deploy by 2035 – largely starting where CP1 ends.', href: props.anchors.sdos },
  { key: 'cp2', when: '2026', what: 'CP2 proposal', note: 'Turns parts of the SDOs into the next regulation (deployment 2028–2040).', href: props.anchors.cp2 },
])
</script>

<style scoped>
.regtl { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0; padding: 0; margin-bottom: 18px; overflow: hidden; }
.step { position: relative; display: grid; gap: 3px; align-content: start; padding: 12px 14px 12px 18px; color: var(--text); text-decoration: none; border-left: 1px solid var(--border); }
.step:first-child { border-left: none; }
a.step:hover { background: var(--surface-2); text-decoration: none; }
.step::before { content: ''; position: absolute; left: -6px; top: 16px; width: 10px; height: 10px; transform: rotate(45deg); background: transparent; border-top: 1px solid var(--border); border-right: 1px solid var(--border); }
.step:first-child::before { display: none; }
.step.now { background: var(--accent-soft); }
.step.now::after { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3px; background: var(--accent); }
.when { font-weight: 700; color: var(--accent); letter-spacing: 0.02em; display: flex; gap: 8px; align-items: center; }
.nowtag { font-weight: 600; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text); background: var(--surface); border: 1px solid var(--border); border-radius: 999px; padding: 0 6px; }
.note { line-height: 1.35; }
@media (max-width: 900px) {
  .regtl { grid-template-columns: 1fr; }
  .step { border-left: none; border-top: 1px solid var(--border); }
  .step:first-child { border-top: none; }
  .step::before { display: none; }
}
</style>
