<template>
  <div class="page">
    <section class="hero">
      <div>
        <h1>LFV in European ATM research</h1>
        <p class="lead">
          What LFV has researched in SESAR, Horizon and Trafikverket-funded projects since 2016, how the projects have built on each other,
          and how they connect to the European ATM Master Plan and the coming Common Project 2.
        </p>
      </div>
      <div class="stats small">
        <span><strong>{{ stats.count }}</strong> research projects</span>
        <span><strong>{{ money(stats.lfvEc) }}</strong> EU funding to LFV</span>
        <span><strong>{{ stats.firstYear }}–{{ stats.lastYear }}</strong> · {{ stats.completed }} completed, {{ stats.ongoing }} ongoing</span>
        <span><strong>{{ stats.sdosCovered }}/10</strong> Master Plan objectives addressed</span>
        <span><strong>{{ stats.partners }}</strong> partner organisations</span>
      </div>
    </section>

    <section class="filters card">
      <div class="filter-row">
        <input v-model="q" class="input search" type="search" placeholder="Search projects, topics, places…" aria-label="Search projects" />
        <MultiSelect v-model="th_" label="Theme" :options="themeOptions" />
        <MultiSelect v-model="grp" label="Programme" :options="groupOptions" />
        <div class="seg" role="group" aria-label="Status">
          <button v-for="s in statusOptions" :key="s.id" :class="{ active: st === s.id }" @click="st = s.id">{{ s.label }}</button>
        </div>
        <select v-model="sdo" class="input sdo-sel" aria-label="Filter by SDO">
          <option value="">All SDOs</option>
          <option v-for="s in sdos" :key="s.id" :value="s.id">SDO {{ s.number }} – {{ t(s.name) }}</option>
        </select>
        <select v-model="sort" class="input" aria-label="Sort">
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
          <option value="size">Project size (EU funding)</option>
          <option value="lfv">EU funding to LFV</option>
          <option value="share">LFV share of project</option>
          <option value="az">A–Z</option>
        </select>
      </div>
      <div v-if="anyFilter" class="filter-row active-row">
        <button v-for="id in th_" :key="id" class="chip active" title="Remove" @click="th_ = th_.filter((x) => x !== id)">
          <span class="dot" :style="{ background: themeColor(id) }" />{{ t(themeById[id].short || themeById[id].name) }} ×
        </button>
        <button v-for="id in grp" :key="id" class="chip active" title="Remove" @click="grp = grp.filter((x) => x !== id)">{{ programmeGroupById[id].short }} ×</button>
        <button class="clear tiny" @click="clear">Clear all</button>
      </div>
    </section>

    <div class="result-line small muted">{{ list.length }} of {{ projects.length }} projects</div>

    <section class="grid">
      <ProjectCard v-for="p in list" :key="p.id" :p="p" />
    </section>
    <p v-if="!list.length" class="muted">No projects match the filters.</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ProjectCard from '../components/ProjectCard.vue'
import MultiSelect from '../components/MultiSelect.vue'
import { projects, sdos, themes, themeById, themeColor, programmeGroups, programmeGroupById, stats, t } from '../lib/data.js'
import { money, statusLabel } from '../lib/format.js'

const q = ref('')
const sdo = ref('')
const th_ = ref([])
const sort = ref('new')
const grp = ref([])
const st = ref('')

const themeOptions = themes.map((th) => ({ id: th.id, label: t(th.name), color: themeColor(th.id) }))
const groupOptions = programmeGroups.map((g) => ({ id: g.id, label: g.label }))
const statusOptions = [{ id: '', label: 'All' }, { id: 'completed', label: statusLabel('completed') }, { id: 'ongoing', label: statusLabel('ongoing') }]
const anyFilter = computed(() => q.value || th_.value.length || sdo.value || grp.value.length || st.value)
const clear = () => { q.value = ''; th_.value = []; sdo.value = ''; grp.value = []; st.value = '' }

const haystack = Object.fromEntries(projects.map((p) => [p.id, [
  p.acronym, p.titleText, p.summaryShort, t(p.description?.long), t(p.lfv_role), p.programme,
  ...(p.sesar_solutions ?? []).map((s) => s.id),
].join(' ').toLowerCase()]))

const list = computed(() => {
  const needle = q.value.trim().toLowerCase()
  const out = projects.filter((p) =>
    (!needle || haystack[p.id].includes(needle)) &&
    (!th_.value.length || th_.value.includes(p.theme)) &&
    (!sdo.value || p.derived.sdos.includes(sdo.value)) &&
    (!grp.value.length || grp.value.includes(p.group)) &&
    (!st.value || st.value === p.status))
  const by = {
    new: (a, b) => b.start - a.start,
    old: (a, b) => a.start - b.start,
    size: (a, b) => (b.ecMax || 0) - (a.ecMax || 0),
    lfv: (a, b) => b.lfvEc - a.lfvEc,
    share: (a, b) => (b.lfvShare || 0) - (a.lfvShare || 0),
    az: (a, b) => a.acronym.localeCompare(b.acronym),
  }[sort.value]
  return out.sort(by)
})
</script>

<style scoped>
.hero { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px 40px; align-items: center; margin-bottom: 18px; }
.lead { color: var(--text-2); font-size: 1.05rem; max-width: 780px; margin: 8px 0 0; }
.stats { display: grid; gap: 3px; color: var(--text-2); padding-left: 20px; border-left: 2px solid var(--border); white-space: nowrap; }
.stats strong { color: var(--text); font-weight: 700; display: inline-block; min-width: 74px; }
@media (max-width: 820px) {
  .hero { grid-template-columns: 1fr; }
  .stats { display: flex; flex-wrap: wrap; gap: 4px 18px; padding-left: 0; border-left: none; white-space: normal; }
  .stats strong { min-width: 0; }
}
.filters { padding: 12px 14px; display: grid; gap: 8px; margin-bottom: 12px; }
.filter-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.search { flex: 1 1 220px; }
.sdo-sel { max-width: 200px; }
.seg { display: inline-flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); }
.seg button { border: none; background: none; padding: 6px 12px; cursor: pointer; color: var(--text-2); font-size: 0.85rem; }
.seg button.active { background: var(--accent-soft); color: var(--text); font-weight: 600; }
.active-row { padding-top: 8px; border-top: 1px solid var(--border); }
.clear { margin-left: auto; background: none; border: none; color: var(--accent); cursor: pointer; }
.result-line { margin: 6px 2px 10px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
</style>
