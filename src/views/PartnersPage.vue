<template>
  <div class="page">
    <PageHead :title="L('Partners')" :stats="headStats"><span v-html="L(INTRO, { v0: projects.length })" /></PageHead>

    <div class="toolbar">
      <input v-model="q" class="input search" type="search" :placeholder="L('Find a partner…')" :aria-label="L('Find a partner')" />
      <select v-model="country" class="input" :aria-label="L('Filter by country')">
        <option value="">{{ L('All countries') }}</option>
        <option v-for="c in countries" :key="c.code" :value="c.code">{{ c.code }} ({{ c.count }})</option>
      </select>
      <div class="seg" role="group" :aria-label="L('View')">
        <button :class="{ active: view === 'chart' }" @click="view = 'chart'">{{ L('Chart') }}</button>
        <button :class="{ active: view === 'table' }" @click="view = 'table'">{{ L('Table') }}</button>
      </div>
    </div>

    <div class="layout">
      <section class="card pad">
        <div class="small muted head-line">{{ L('Shared projects with LFV · {n} of {total} partners', { n: shown.length, total: filtered.length }) }}</div>
        <div v-if="view === 'chart'" class="bars">
          <button v-for="o in shown" :key="o.key" class="bar-row" :class="{ active: sel === o.key }" @click="sel = sel === o.key ? null : o.key"
            @mouseenter="(e) => showTooltip(e, o.fullName, [L('{n} shared projects', { n: o.projects.length }), o.country])" @mousemove="moveTooltip" @mouseleave="hideTooltip">
            <span class="bname">{{ o.name }} <span class="tiny muted">{{ o.country }}</span></span>
            <span class="btrack"><span class="bfill" :style="{ width: (o.projects.length / max) * 100 + '%' }" /></span>
            <span class="bval">{{ o.projects.length }}</span>
          </button>
        </div>
        <table v-else class="tbl small">
          <thead><tr><th>{{ L('Organisation') }}</th><th>{{ L('Country') }}</th><th class="num">{{ L('Shared projects') }}</th></tr></thead>
          <tbody>
            <tr v-for="o in shown" :key="o.key" :class="{ active: sel === o.key }" @click="sel = o.key">
              <td>{{ o.fullName }}</td><td>{{ o.country }}</td><td class="num">{{ o.projects.length }}</td>
            </tr>
          </tbody>
        </table>
        <button v-if="filtered.length > limit" class="more small" @click="limit += 40">{{ L('Show more') }}</button>
      </section>

      <aside class="card pad side">
        <template v-if="selOrg">
          <h2>{{ selOrg.name }}</h2>
          <div class="small muted">{{ selOrg.fullName }} · {{ selOrg.country }}</div>
          <div class="small stat">{{ L('{n} projects together with LFV', { n: selOrg.projects.length }) }}</div>
          <div class="plist">
            <RouterLink v-for="p in selProjects" :key="p.id" :to="`/project/${p.id}`" class="pitem">
              <span class="dot" :style="{ background: themeColor(p.theme) }" />
              <span class="pacr">{{ p.acronym }}</span>
              <span class="tiny muted">{{ years(p) }}</span>
            </RouterLink>
          </div>
        </template>
        <template v-else>
          <h2>{{ L('Countries') }}</h2>
          <div class="small muted">{{ L('Partner organisations per country') }}</div>
          <div class="ctry">
            <div v-for="c in countries.slice(0, 16)" :key="c.code" class="crow">
              <span class="ccode">{{ c.code }}</span>
              <span class="btrack"><span class="bfill" :style="{ width: (c.count / countries[0].count) * 100 + '%' }" /></span>
              <span class="bval tiny">{{ c.count }}</span>
            </div>
          </div>
        </template>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { L } from '../lib/i18n.js'
const INTRO = `The organisations LFV has worked with most often across its {v0} projects (from the CORDIS participant lists, plus the partners named for Trafikverket-funded projects). Click a partner to see the shared projects.`
import PageHead from '../components/PageHead.vue'
import { ref, computed, onBeforeUnmount } from 'vue'
import { projects, projectById, partnerIndex, themeColor } from '../lib/data.js'
import { years } from '../lib/format.js'
import { showTooltip, moveTooltip, hideTooltip } from '../lib/tooltip.js'

const q = ref('')
const country = ref('')
const view = ref('chart')
const limit = ref(40)
const sel = ref(null)

const countries = (() => {
  const m = {}
  for (const o of partnerIndex) if (o.country) m[o.country] = (m[o.country] || 0) + 1
  return Object.entries(m).map(([code, count]) => ({ code, count })).sort((a, b) => b.count - a.count)
})()

const filtered = computed(() => {
  const n = q.value.trim().toLowerCase()
  return partnerIndex.filter((o) => (!country.value || o.country === country.value) &&
    (!n || o.name.toLowerCase().includes(n) || o.fullName.toLowerCase().includes(n)))
})
const shown = computed(() => filtered.value.slice(0, limit.value))
const max = computed(() => Math.max(1, ...shown.value.map((o) => o.projects.length)))
const selOrg = computed(() => partnerIndex.find((o) => o.key === sel.value))
const selProjects = computed(() => (selOrg.value?.projects ?? []).map((id) => projectById[id]).sort((a, b) => a.start - b.start))
onBeforeUnmount(hideTooltip)

// key figures shown top right
const headStats = (() => {
  const top = partnerIndex[0]
  return [
    { num: partnerIndex.length, label: L('partner organisations') },
    { num: countries.length, label: L('countries') },
    { num: partnerIndex.filter((o) => o.projects.length >= 5).length, label: L('partners in 5+ projects') },
    { num: top.projects.length, label: L('projects with {name}', { name: top.name }), title: L('Most frequent partner') },
  ]
})()
</script>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
.search { flex: 1 1 240px; }
.seg { display: inline-flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); }
.seg button { border: none; background: none; padding: 6px 12px; cursor: pointer; color: var(--text-2); font-size: 0.85rem; }
.seg button.active { background: var(--accent-soft); color: var(--text); font-weight: 600; }
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 16px; align-items: start; }
.pad { padding: 14px 16px; }
.head-line { margin-bottom: 8px; }
.bars { display: grid; gap: 1px; }
.bar-row { display: grid; grid-template-columns: 220px 1fr 34px; gap: 10px; align-items: center; border: none; background: none; padding: 4px 6px; border-radius: 6px; cursor: pointer; text-align: left; color: var(--text); }
.bar-row:hover, .bar-row.active { background: var(--surface-2); }
.bname { font-size: 0.85rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btrack { height: 12px; display: block; }
.bfill { display: block; height: 100%; background: var(--fl-connected-automated-atm); border-radius: 0 4px 4px 0; min-width: 2px; }
.bval { font-size: 0.82rem; color: var(--text-2); text-align: right; font-variant-numeric: tabular-nums; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { padding: 6px 8px; border-bottom: 1px solid var(--border); text-align: left; }
.tbl th { color: var(--text-2); font-weight: 600; }
.tbl tr { cursor: pointer; }
.tbl tr.active td, .tbl tbody tr:hover td { background: var(--surface-2); }
.num { text-align: right !important; font-variant-numeric: tabular-nums; }
.more { margin-top: 10px; background: none; border: none; color: var(--accent); cursor: pointer; }
.side { position: sticky; top: 72px; display: grid; gap: 6px; }
.stat { margin: 6px 0; }
.plist { display: grid; gap: 2px; max-height: 60vh; overflow-y: auto; }
.pitem { display: grid; grid-template-columns: 12px 1fr auto; gap: 8px; align-items: center; padding: 4px 4px; border-radius: 6px; color: var(--text); text-decoration: none; }
.pitem:hover { background: var(--surface-2); text-decoration: none; }
.pacr { font-weight: 600; font-size: 0.88rem; }
.ctry { display: grid; gap: 4px; margin-top: 8px; }
.crow { display: grid; grid-template-columns: 34px 1fr 28px; gap: 8px; align-items: center; }
.ccode { font-size: 0.8rem; font-weight: 600; }
@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .side { position: static; }
  .bar-row { grid-template-columns: 140px 1fr 30px; }
}
</style>
