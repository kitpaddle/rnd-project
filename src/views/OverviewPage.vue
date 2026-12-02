<template>
  <div class="page">
    <section class="hero">
      <div>
        <h1>LFV in European ATM research</h1>
        <p class="lead">
          What LFV has researched in SESAR and Horizon projects since 2016, how the projects have built on each other,
          and how they connect to the European ATM Master Plan and the coming Common Project 2.
        </p>
      </div>
      <div class="tiles">
        <div class="tile card"><div class="tile-num">{{ stats.count }}</div><div class="tile-lbl">research projects</div></div>
        <div class="tile card"><div class="tile-num">{{ money(stats.lfvEc) }}</div><div class="tile-lbl">EU funding to LFV</div></div>
        <div class="tile card"><div class="tile-num">{{ stats.firstYear }}–{{ stats.lastYear }}</div><div class="tile-lbl">{{ stats.completed }} completed · {{ stats.ongoing }} ongoing</div></div>
        <div class="tile card"><div class="tile-num">{{ stats.sdosCovered }}/10</div><div class="tile-lbl">Master Plan deployment objectives addressed</div></div>
        <div class="tile card"><div class="tile-num">{{ stats.partners }}</div><div class="tile-lbl">partner organisations</div></div>
      </div>
    </section>

    <section class="filters card">
      <div class="filter-row">
        <input v-model="q" class="input search" type="search" placeholder="Search projects, topics, places…" aria-label="Search projects" />
        <select v-model="sdo" class="input" aria-label="Filter by SDO">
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
      <div class="filter-row chips">
        <span class="flabel tiny muted">Theme</span>
        <button v-for="th in themes" :key="th.id" class="chip" :class="{ active: th_.includes(th.id) }" @click="toggle(th_, th.id)">
          <span class="dot" :style="{ background: themeColor(th.id) }" />{{ t(th.name) }}
        </button>
      </div>
      <div class="filter-row chips">
        <span class="flabel tiny muted">Topic</span>
        <button v-for="f in usedFlagships" :key="f.id" class="chip" :class="{ active: fl.includes(f.id) }" @click="toggle(fl, f.id)">
          {{ t(f.name) }}
        </button>
      </div>
      <div class="filter-row chips">
        <span class="flabel tiny muted">Programme</span>
        <button v-for="g in programmeGroups" :key="g.id" class="chip" :class="{ active: grp.includes(g.id) }" @click="toggle(grp, g.id)">{{ g.short }}</button>
        <span class="flabel tiny muted sep">Status</span>
        <button v-for="s in ['completed', 'ongoing']" :key="s" class="chip" :class="{ active: st.includes(s) }" @click="toggle(st, s)">{{ statusLabel(s) }}</button>
        <button v-if="anyFilter" class="clear tiny" @click="clear">Clear filters</button>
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
import { ref, computed, reactive } from 'vue'
import ProjectCard from '../components/ProjectCard.vue'
import { projects, flagships, sdos, themes, themeColor, programmeGroups, stats, t } from '../lib/data.js'
import { money, statusLabel } from '../lib/format.js'

const q = ref('')
const sdo = ref('')
const th_ = reactive([])
const sort = ref('new')
const fl = reactive([])
const grp = reactive([])
const st = reactive([])

const usedFlagships = flagships.filter((f) => projects.some((p) => p.flagships.includes(f.id)))
const toggle = (arr, v) => { const i = arr.indexOf(v); i >= 0 ? arr.splice(i, 1) : arr.push(v) }
const anyFilter = computed(() => q.value || th_.length || sdo.value || fl.length || grp.length || st.length)
const clear = () => { q.value = ''; th_.splice(0); sdo.value = ''; fl.splice(0); grp.splice(0); st.splice(0) }

const haystack = Object.fromEntries(projects.map((p) => [p.id, [
  p.acronym, p.titleText, p.summaryShort, t(p.description?.long), t(p.lfv_role), p.programme,
  ...(p.sesar_solutions ?? []).map((s) => s.id),
].join(' ').toLowerCase()]))

const list = computed(() => {
  const needle = q.value.trim().toLowerCase()
  const out = projects.filter((p) =>
    (!needle || haystack[p.id].includes(needle)) &&
    (!th_.length || th_.includes(p.theme)) &&
    (!sdo.value || p.derived.sdos.includes(sdo.value)) &&
    (!fl.length || p.flagships.some((f) => fl.includes(f))) &&
    (!grp.length || grp.includes(p.group)) &&
    (!st.length || st.includes(p.status)))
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
.hero { display: grid; gap: 22px; margin-bottom: 22px; }
.lead { color: var(--text-2); font-size: 1.05rem; max-width: 780px; margin: 8px 0 0; }
.tiles { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
.tile { padding: 14px 16px; }
.tile-num { font-size: 1.6rem; font-weight: 750; letter-spacing: -0.02em; }
.tile-lbl { color: var(--text-2); font-size: 0.82rem; line-height: 1.3; }
.filters { padding: 14px 16px; display: grid; gap: 10px; margin-bottom: 12px; }
.filter-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.search { flex: 1 1 260px; }
.flabel { min-width: 68px; }
.flabel.sep { margin-left: 10px; min-width: auto; }
.clear { margin-left: auto; background: none; border: none; color: var(--accent); cursor: pointer; }
.result-line { margin: 6px 2px 10px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
@media (max-width: 900px) { .tiles { grid-template-columns: repeat(2, 1fr); } }
</style>
