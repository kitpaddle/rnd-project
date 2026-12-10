<template>
  <RouterLink :to="`/project/${p.id}`" class="pcard card">
    <div class="pcard-stripe" :style="{ background: themeColor(p.theme) }" :title="t(themeById[p.theme].name)" />
    <div class="pcard-body">
      <div class="pcard-top">
        <span class="badge">{{ group.short }}</span>
        <span v-if="p.trv && p.group !== 'trv'" class="badge" :title="L('Also co-funded nationally by Trafikverket')">+ Trafikverket</span>
        <span class="badge" :class="p.status">{{ statusLabel(p.status) }}</span>
        <span class="pcard-years tiny muted">{{ years(p) }}</span>
      </div>
      <h3 class="pcard-acronym">{{ p.acronym }}</h3>
      <div class="pcard-title small muted">{{ p.titleText }}</div>
      <p class="pcard-summary small">{{ p.summaryShort }}</p>
      <div class="pcard-foot tiny">
        <span v-if="p.derived.sdos.length" class="sdo-list">
          <span v-for="s in p.derived.sdos" :key="s" class="sdo" :title="t(sdoById[s].name)">{{ s.replace('SDO', 'SDO ') }}</span>
        </span>
        <span v-if="p.trl.na" class="muted trl">TRL {{ L('n/a') }}</span>
        <span v-else class="muted trl">TRL {{ p.trl.start }}<template v-if="p.trl.end !== p.trl.start">→{{ p.trl.end }}</template></span>
      </div>
      <div v-if="p.group === 'trv'" class="pcard-money tiny">
        <span class="muted">{{ L('Funded by Trafikverket') }}</span>
      </div>
      <div v-else class="pcard-money tiny">
        <span :title="L('EU funding for the whole project')"><span class="muted">{{ L('Project') }}</span> {{ money(p.ecMax) }}</span>
        <span v-if="p.lfvEc" :title="L('EU funding to LFV')"><span class="muted">LFV</span> {{ money(p.lfvEc) }}</span>
        <span v-else class="muted" :title="L('CORDIS reports no EU contribution to LFV for this project')">{{ L('LFV funding not reported') }}</span>
      </div>
    </div>
  </RouterLink>
</template>

<script setup>
import { L } from '../lib/i18n.js'
import { computed } from 'vue'
import { t, sdoById, programmeGroupById, themeById, themeColor } from '../lib/data.js'
import { money, years, statusLabel } from '../lib/format.js'

const props = defineProps({ p: { type: Object, required: true } })
const group = computed(() => programmeGroupById[props.p.group])
</script>

<style scoped>
.pcard { display: flex; overflow: hidden; color: var(--text); text-decoration: none; transition: box-shadow 0.15s, transform 0.15s, border-color 0.15s; height: 100%; }
.pcard:hover { text-decoration: none; box-shadow: var(--shadow-lg); border-color: var(--border-strong); transform: translateY(-1px); }
.pcard-stripe { width: 4px; flex: none; }
.pcard-body { padding: 14px 16px 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1; }
.pcard-top { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.pcard-years { margin-left: auto; }
.pcard-acronym { font-size: 1.12rem; margin-top: 2px; }
.pcard-title { line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.pcard-summary { margin: 2px 0 0; color: var(--text); line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.pcard-foot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; border-top: 1px solid var(--border); padding-top: 8px; margin-top: auto; }
.sdo-list { display: inline-flex; gap: 4px; flex-wrap: wrap; }
.sdo { background: var(--accent-soft); color: var(--accent); border-radius: 4px; padding: 0 6px; font-weight: 600; }
.pcard-foot .trl { margin-left: auto; }
.pcard-money { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
</style>
