<template>
  <div class="page">
    <PageHead :title="L('LFV in European ATM research')" :stats="headStats">{{ L(INTRO) }}
      <span class="newcomer">{{ L('New to SESAR, the Master Plan and Common Projects?') }} <RouterLink to="/sesar-explained">{{ L('Start with SESAR Explained') }} →</RouterLink></span></PageHead>

    <section class="filters card">
      <div class="filter-row">
        <input v-model="q" class="input search" type="search" :placeholder="L('Search projects, topics, places…')" :aria-label="L('Search projects')" />
        <MultiSelect v-model="th_" :label="L('Theme')" :options="themeOptions" />
        <MultiSelect v-model="grp" :label="L('Programme')" :options="groupOptions" />
        <div class="seg" role="group" :aria-label="L('Status')">
          <button v-for="s in statusOptions" :key="s.id" :class="{ active: st === s.id }" @click="st = s.id">{{ s.label }}</button>
        </div>
        <select v-model="sdo" class="input sdo-sel" :aria-label="L('Filter by SDO')">
          <option value="">{{ L('All SDOs') }}</option>
          <option v-for="s in sdos" :key="s.id" :value="s.id">SDO {{ s.number }} – {{ t(s.name) }}</option>
        </select>
        <select v-model="sort" class="input" :aria-label="L('Sort')">
          <option value="new">{{ L('Newest first') }}</option>
          <option value="old">{{ L('Oldest first') }}</option>
          <option value="size">{{ L('Project size (EU funding)') }}</option>
          <option value="lfv">{{ L('EU funding to LFV') }}</option>
          <option value="share">{{ L('LFV share of project') }}</option>
          <option value="az">A–Z</option>
        </select>
      </div>
      <div v-if="anyFilter" class="filter-row active-row">
        <button v-for="id in th_" :key="id" class="chip active" :title="L('Remove')" @click="th_ = th_.filter((x) => x !== id)">
          <span class="dot" :style="{ background: themeColor(id) }" />{{ t(themeById[id].short || themeById[id].name) }} ×
        </button>
        <button v-for="id in grp" :key="id" class="chip active" :title="L('Remove')" @click="grp = grp.filter((x) => x !== id)">{{ programmeGroupById[id].short }} ×</button>
        <button class="clear tiny" @click="clear">{{ L('Clear all') }}</button>
      </div>
    </section>

    <div class="result-line small muted">{{ L('{n} of {total} projects', { n: list.length, total: projects.length }) }}</div>

    <section class="grid">
      <ProjectCard v-for="p in list" :key="p.id" :p="p" />
    </section>
    <p v-if="!list.length" class="muted">{{ L('No projects match the filters.') }}</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ProjectCard from '../components/ProjectCard.vue'
import MultiSelect from '../components/MultiSelect.vue'
import PageHead from '../components/PageHead.vue'
import { L } from '../lib/i18n.js'
import { projects, sdos, themes, themeById, themeColor, programmeGroups, programmeGroupById, stats, t } from '../lib/data.js'
import { money, statusLabel } from '../lib/format.js'

const q = ref('')
const sdo = ref('')
const th_ = ref([])
const sort = ref('new')
const grp = ref([])
const st = ref('')

const INTRO = `What LFV has researched in SESAR, Horizon and Trafikverket-funded projects since 2016, how the projects have built on each other,
and how they connect to the European ATM Master Plan and the coming Common Project 2.`
const headStats = [
  { num: stats.count, label: L('research projects') },
  { num: money(stats.lfvEc), label: L('EU funding to LFV') },
  { num: `${stats.firstYear}–${stats.lastYear}`, label: L('{c} completed, {o} ongoing', { c: stats.completed, o: stats.ongoing }) },
  { num: `${stats.sdosCovered}/10`, label: L('Master Plan objectives addressed') },
  { num: stats.partners, label: L('partner organisations') },
]
const themeOptions = themes.map((th) => ({ id: th.id, label: t(th.name), color: themeColor(th.id) }))
const groupOptions = programmeGroups.map((g) => ({ id: g.id, label: g.label }))
const statusOptions = [{ id: '', label: L('All') }, { id: 'completed', label: statusLabel('completed') }, { id: 'ongoing', label: statusLabel('ongoing') }]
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
.newcomer { display: block; margin-top: 6px; }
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
