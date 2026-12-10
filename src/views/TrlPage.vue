<template>
  <div class="page">
    <PageHead :title="L('Technology readiness')" :stats="headStats"><span v-html="L(INTRO)" /></PageHead>

    <section class="card pad">
      <div class="head-row">
        <h2>{{ L('Where projects ended up') }}</h2>
        <div class="seg" role="group" :aria-label="L('Rows')">
          <button :class="{ active: rows === 'theme' }" @click="rows = 'theme'">{{ L('By theme') }}</button>
          <button :class="{ active: rows === 'programme' }" @click="rows = 'programme'">{{ L('By programme') }}</button>
          <button :class="{ active: rows === 'topic' }" @click="rows = 'topic'">{{ L('By topic') }}</button>
        </div>
      </div>
      <p class="small muted">{{ L('Number of projects reaching each TRL at the end of the project.') }}<template v-if="rows === 'topic'"> {{ L('A project is counted under every topic it touches, so the topic totals add up to more than {n}.', { n: projects.length }) }}</template></p>
      <div class="hm-wrap">
        <table class="hm">
          <thead>
            <tr><th></th><th v-for="n in 9" :key="n" class="num">TRL {{ n }}</th><th class="num">{{ L('Total') }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in heat" :key="r.key">
              <th class="rlabel"><span v-if="r.color" class="dot" :style="{ background: r.color }" />{{ r.label }}</th>
              <td v-for="(v, i) in r.cells" :key="i" class="cell" :style="cellStyle(v)"
                @mouseenter="(e) => v && showTooltip(e, `${r.label} · TRL ${i + 1}`, [(v > 1 ? L('{n} projects', { n: v }) : L('1 project')), r.names[i].join(', ')])"
                @mousemove="moveTooltip" @mouseleave="hideTooltip">{{ v || '' }}</td>
              <td class="num total">{{ r.total }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="scale tiny muted">
        <span>{{ L('fewer') }}</span>
        <span v-for="i in 7" :key="i" class="sw" :style="{ background: `var(--seq-${i})` }" />
        <span>{{ L('more') }}</span>
      </div>
    </section>

    <section class="card pad">
      <div class="head-row">
        <h2>{{ L('Maturity progress per project') }}</h2>
        <select v-model="sortBy" class="input" :aria-label="L('Sort')">
          <option value="start">{{ L('By start date') }}</option>
          <option value="gain">{{ L('By TRL gained') }}</option>
          <option value="end">{{ L('By end TRL') }}</option>
        </select>
      </div>
      <p class="small muted">{{ L('Each line runs from the TRL at project start (hollow) to the TRL at the end (filled). Ongoing projects show the target.') }}</p>
      <ColorLens />
      <div class="db">
        <div class="db-axis">
          <span />
          <span class="db-scale"><span v-for="n in 9" :key="n" :style="{ left: pos(n) + '%' }" class="db-tick tiny muted">{{ n }}</span></span>
        </div>
        <RouterLink v-for="p in sorted" :key="p.id" :to="`/project/${p.id}`" class="db-row"
          @mouseenter="(e) => showTooltip(e, p.acronym, [`TRL ${p.trl.start} → ${p.trl.end}`, t(p.trl.note) || p.titleText], markColor(p))"
          @mousemove="moveTooltip" @mouseleave="hideTooltip">
          <span class="db-name">{{ p.acronym }}<span v-if="p.status === 'ongoing'" class="tiny muted"> · {{ L('ongoing') }}</span></span>
          <span class="db-scale">
            <span v-for="n in 9" :key="n" class="db-grid" :style="{ left: pos(n) + '%' }" />
            <span class="db-line" :style="{ left: pos(p.trl.start) + '%', width: pos(p.trl.end) - pos(p.trl.start) + '%', background: markColor(p) }" />
            <span class="db-dot start" :style="{ left: pos(p.trl.start) + '%', borderColor: markColor(p) }" />
            <span class="db-dot end" :class="{ ongoing: p.status === 'ongoing' }" :style="{ left: pos(p.trl.end) + '%', background: markColor(p), borderColor: markColor(p) }" />
          </span>
        </RouterLink>
      </div>

    </section>
  </div>
</template>

<script setup>
import { L } from '../lib/i18n.js'
const INTRO = `How mature the concepts were when LFV's projects started and finished, on the Technology Readiness Level scale (TRL 1 = basic principles, 6 = validated in a relevant environment, 8–9 = ready for and proven in operations).`
import PageHead from '../components/PageHead.vue'
import { ref, computed, onBeforeUnmount } from 'vue'
import { projects as allProjects, usedFlagships as usedFl, programmeGroups, themes, themeColor, t } from '../lib/data.js'
import { markColor } from '../lib/lens.js'
// Projects with trl.na (e.g. transversal PJ19/PJ20) have no maturity to plot.
const projects = allProjects.filter((p) => !p.trl.na)
import ColorLens from '../components/ColorLens.vue'
import { showTooltip, moveTooltip, hideTooltip } from '../lib/tooltip.js'

const rows = ref('theme')
const sortBy = ref('start')
const usedFlagships = usedFl()

const heat = computed(() => {
  const groups = rows.value === 'topic'
    ? usedFlagships.map((f) => ({ key: f.id, label: t(f.name), color: null, match: (p) => p.flagships.includes(f.id) }))
    : rows.value === 'theme'
    ? themes.map((th) => ({ key: th.id, label: t(th.name), color: themeColor(th.id), match: (p) => p.theme === th.id }))
    : programmeGroups.map((g) => ({ key: g.id, label: g.label, color: null, match: (p) => p.group === g.id }))
  return groups.map((g) => {
    const cells = Array(9).fill(0), names = Array.from({ length: 9 }, () => [])
    const list = projects.filter(g.match)
    for (const p of list) { cells[p.trl.end - 1]++; names[p.trl.end - 1].push(p.acronym) }
    return { ...g, cells, names, total: list.length }
  }).filter((r) => r.total)
})
const maxCell = computed(() => Math.max(...heat.value.flatMap((r) => r.cells)))
const cellStyle = (v) => {
  if (!v) return { background: 'var(--seq-0)' }
  const step = Math.max(1, Math.ceil((v / maxCell.value) * 7))
  return { background: `var(--seq-${step})`, color: step >= 5 ? 'var(--seq-ink-hi)' : 'var(--seq-ink-lo)' }
}

const pos = (n) => ((n - 1) / 8) * 100
const sorted = computed(() => {
  const by = {
    start: (a, b) => a.start - b.start,
    gain: (a, b) => (b.trl.end - b.trl.start) - (a.trl.end - a.trl.start) || b.trl.end - a.trl.end,
    end: (a, b) => b.trl.end - a.trl.end || b.trl.start - a.trl.start,
  }[sortBy.value]
  return [...projects].sort(by)
})
onBeforeUnmount(hideTooltip)

// key figures shown top right
const headStats = (() => {
  const ends = projects.map((p) => p.trl.end).sort((a, b) => a - b)
  const gain = projects.reduce((s, p) => s + (p.trl.end - p.trl.start), 0) / projects.length
  return [
    { num: projects.length, label: L('projects') },
    { num: ends[Math.floor(ends.length / 2)], label: L('median TRL at the end') },
    { num: projects.filter((p) => p.trl.end >= 6).length, label: L('ended at TRL 6 or higher') },
    { num: '+' + gain.toFixed(1), label: L('average TRL gain per project') },
  ]
})()
</script>

<style scoped>
.pad { padding: 16px 18px; margin-bottom: 18px; }
.head-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.seg { display: inline-flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); }
.seg button { border: none; background: none; padding: 6px 12px; cursor: pointer; color: var(--text-2); font-size: 0.85rem; }
.seg button.active { background: var(--accent-soft); color: var(--text); font-weight: 600; }
.hm-wrap { overflow-x: auto; }
.hm { border-collapse: separate; border-spacing: 2px; width: 100%; font-size: 0.85rem; }
.hm th { font-weight: 600; color: var(--text-2); font-size: 0.78rem; padding: 4px 6px; }
.rlabel { text-align: left; white-space: nowrap; color: var(--text) !important; font-weight: 500 !important; }
.rlabel .dot { margin-right: 6px; }
.cell { text-align: center; height: 34px; min-width: 44px; border-radius: 4px; font-weight: 600; font-variant-numeric: tabular-nums; }
.num { text-align: center; }
.total { color: var(--text-2); font-variant-numeric: tabular-nums; }
.scale { display: flex; align-items: center; gap: 3px; margin-top: 10px; justify-content: flex-end; }
.sw { width: 22px; height: 10px; border-radius: 2px; }
.db { display: grid; gap: 0; margin-top: 8px; }
.db-axis, .db-row { display: grid; grid-template-columns: 170px 1fr; gap: 12px; align-items: center; }
.db-row { padding: 3px 4px; border-radius: 6px; color: var(--text); text-decoration: none; }
.db-row:hover { background: var(--surface-2); text-decoration: none; }
.db-name { font-size: 0.84rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.db-scale { position: relative; height: 16px; margin: 0 8px; }
.db-axis .db-scale { height: 18px; }
.db-tick { position: absolute; transform: translateX(-50%); }
.db-grid { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--grid); }
.db-line { position: absolute; top: 7px; height: 2px; }
.db-dot { position: absolute; top: 3px; width: 10px; height: 10px; border-radius: 50%; transform: translateX(-50%); border: 2px solid; }
.db-dot.start { background: var(--surface); }
.db-dot.end.ongoing { background: var(--surface) !important; border-style: dashed; }
.legend-bottom { margin-top: 12px; }
@media (max-width: 640px) { .db-axis, .db-row { grid-template-columns: 110px 1fr; } }
</style>
