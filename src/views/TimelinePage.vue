<template>
  <div class="page">
    <header class="page-head">
      <h1>Timeline</h1>
      <p>Every project as a bar over time. Arrows show how projects built on each other – from SESAR 2020 Wave 1 through
        to SESAR 3. Hover a project to highlight its predecessors and successors; click to open it.
        Links come from the projects' own documents (OSEDs, plans, reports); predecessors outside LFV's portfolio are named in grey.</p>
    </header>

    <div class="toolbar">
      <div class="seg" role="group" aria-label="Group by">
        <button :class="{ active: mode === 'threads' }" @click="mode = 'threads'">Group by research thread</button>
        <button :class="{ active: mode === 'topic' }" @click="mode = 'topic'">Group by topic</button>
      </div>
      <div class="legend">
        <span v-for="f in usedFlagships" :key="f.id"><span class="dot" :style="{ background: flagshipColor(f.id) }" />{{ t(f.name) }}</span>
        <span><svg width="26" height="10"><path d="M1 5 H20" stroke="var(--text-3)" stroke-width="1.5" marker-end="url(#arrow-legend)" /><defs><marker id="arrow-legend" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="var(--text-3)" /></marker></defs></svg>builds on</span>
      </div>
    </div>

    <div ref="wrap" class="chart card">
      <svg :width="W" :height="H" class="tl" role="img" aria-label="Timeline of LFV research projects">
        <defs>
          <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="var(--text-3)" />
          </marker>
          <marker id="arrow-hi" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="var(--text)" />
          </marker>
        </defs>

        <!-- programme periods -->
        <g class="periods">
          <g v-for="per in periods" :key="per.label">
            <rect :x="x(per.start)" :y="6" :width="x(per.end) - x(per.start)" height="18" rx="4" class="period" />
            <text :x="x(per.start) + 8" y="19" class="period-label">{{ per.label }}</text>
          </g>
        </g>

        <!-- year grid -->
        <g class="grid">
          <g v-for="yr in yearTicks" :key="yr.getFullYear()">
            <line :x1="x(yr)" :x2="x(yr)" :y1="AXIS_Y - 4" :y2="H - 4" />
            <text :x="x(yr) + 4" :y="AXIS_Y + 8" class="year">{{ yr.getFullYear() }}</text>
          </g>
          <line :x1="x(TODAY)" :x2="x(TODAY)" :y1="AXIS_Y - 4" :y2="H - 4" class="today" />
          <text :x="x(TODAY) + 4" :y="H - 8" class="today-label">today</text>
        </g>

        <!-- group headers -->
        <g v-for="g in layout.groups" :key="g.key">
          <text :x="0" :y="g.y + 18" class="ghead">{{ g.label }}</text>
          <line :x1="0" :x2="W" :y1="g.y + 26" :y2="g.y + 26" class="gline" />
        </g>

        <!-- lineage arrows -->
        <g class="edges">
          <path v-for="e in layout.edges" :key="e.key" :d="e.d" class="edge" :class="{ hi: isEdgeHi(e), dim: hover && !isEdgeHi(e) }"
            :marker-end="isEdgeHi(e) ? 'url(#arrow-hi)' : 'url(#arrow)'" />
        </g>

        <!-- bars -->
        <g v-for="r in layout.rows" :key="r.p.id" class="row" :class="{ dim: hover && !hiSet.has(r.p.id) }"
          @mouseenter="(e) => enter(e, r.p)" @mousemove="moveTooltip" @mouseleave="leave" @click="open(r.p)">
          <rect :x="0" :y="r.y - ROW / 2" :width="W" :height="ROW" class="hit" />
          <text :x="LABEL_W - 10" :y="r.y + 4" class="rlabel" text-anchor="end">{{ r.p.acronym }}</text>
          <rect :x="x(r.p.start)" :y="r.y - BAR / 2" :width="Math.max(4, x(r.p.end) - x(r.p.start))" :height="BAR" rx="4"
            :fill="flagshipColor(r.p.primaryFlagship)" :class="['bar', r.p.status]" />
          <text v-if="r.p.externalPredecessors.length" v-bind="extPos(r.p)" :y="r.y + 4" class="ext">builds on {{ r.p.externalPredecessors.join(', ') }} (external)</text>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { scaleTime, timeYear } from 'd3'
import { projects, lineageEdges, flagships, flagshipById, flagshipColor, t, TODAY } from '../lib/data.js'
import { period, money } from '../lib/format.js'
import { showTooltip, moveTooltip, hideTooltip } from '../lib/tooltip.js'

const router = useRouter()
const mode = ref('threads')
const wrap = ref(null)
const W = ref(1100)
const LABEL_W = 150
const ROW = 24
const BAR = 13
const AXIS_Y = 40
const GROUP_H = 34

const usedFlagships = flagships.filter((f) => projects.some((p) => p.primaryFlagship === f.id))
const minDate = new Date('2016-06-01')
const maxDate = new Date('2030-01-01')
const x = (d) => xScale.value(d)
const xScale = computed(() => scaleTime().domain([minDate, maxDate]).range([LABEL_W, W.value - 16]))
const yearTicks = timeYear.range(new Date('2017-01-01'), maxDate)
const periods = [
  { label: 'SESAR 2020', start: new Date('2016-09-01'), end: new Date('2023-06-30') },
  { label: 'SESAR 3', start: new Date('2022-09-01'), end: new Date('2029-12-31') },
]

// --- research threads = connected components of the lineage graph ---
const threads = (() => {
  const parent = Object.fromEntries(projects.map((p) => [p.id, p.id]))
  const find = (a) => (parent[a] === a ? a : (parent[a] = find(parent[a])))
  for (const e of lineageEdges) parent[find(e.source)] = find(e.target)
  const comps = {}
  for (const p of projects) (comps[find(p.id)] ??= []).push(p)
  return Object.values(comps).map((list) => list.sort((a, b) => a.start - b.start || a.acronym.localeCompare(b.acronym)))
})()

const threadName = (list) => {
  const topics = {}
  list.forEach((p) => (topics[p.primaryFlagship] = (topics[p.primaryFlagship] || 0) + 1))
  const top = Object.entries(topics).sort((a, b) => b[1] - a[1])[0][0]
  return `${t(flagshipById[top].name)} — ${list[0].acronym} → ${list[list.length - 1].acronym} (${list.length} projects)`
}

const layout = computed(() => {
  let groups
  if (mode.value === 'threads') {
    const multi = threads.filter((l) => l.length > 1).sort((a, b) => b.length - a.length || a[0].start - b[0].start)
    const singles = threads.filter((l) => l.length === 1).flat().sort((a, b) => a.start - b.start)
    groups = multi.map((l) => ({ key: l[0].id, label: threadName(l), list: l }))
    groups.push({ key: 'singles', label: `No documented predecessor or successor among LFV projects (${singles.length})`, list: singles })
  } else {
    groups = usedFlagships.map((f) => ({
      key: f.id, label: `${t(f.name)} (${projects.filter((p) => p.primaryFlagship === f.id).length})`,
      list: projects.filter((p) => p.primaryFlagship === f.id).sort((a, b) => a.start - b.start),
    }))
  }
  let y = AXIS_Y + 18
  const rows = [], gs = []
  for (const g of groups) {
    gs.push({ key: g.key, label: g.label, y })
    y += GROUP_H
    for (const p of g.list) { rows.push({ p, y: y + ROW / 2 }); y += ROW }
    y += 10
  }
  const yOf = Object.fromEntries(rows.map((r) => [r.p.id, r.y]))
  const edges = lineageEdges.map((e) => {
    const a = projects.find((p) => p.id === e.source), b = projects.find((p) => p.id === e.target)
    const x1 = Math.min(x(a.end), x(b.start) - 2), y1 = yOf[e.source]
    const x2 = x(b.start) - 1, y2 = yOf[e.target]
    const dx = Math.max(18, Math.abs(x2 - x1) * 0.5)
    const d = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`
    return { key: e.source + '>' + e.target, d, source: e.source, target: e.target }
  })
  return { rows, groups: gs, edges, height: y + 10 }
})
const H = computed(() => layout.value.height)

// --- hover highlighting of the lineage chain ---
const hover = ref(null)
const hiSet = computed(() => {
  if (!hover.value) return new Set()
  const s = new Set([hover.value])
  const walk = (id, dir) => {
    for (const e of lineageEdges) {
      const [from, to] = dir === 'down' ? [e.source, e.target] : [e.target, e.source]
      if (from === id && !s.has(to)) { s.add(to); walk(to, dir) }
    }
  }
  walk(hover.value, 'down'); walk(hover.value, 'up')
  return s
})
const isEdgeHi = (e) => hover.value && hiSet.value.has(e.source) && hiSet.value.has(e.target)

function extPos(p) {
  const w = (p.externalPredecessors.join(', ').length + 21) * 5.6
  return x(p.end) + 8 + w < W.value ? { x: x(p.end) + 8, 'text-anchor': 'start' } : { x: x(p.start) - 8, 'text-anchor': 'end' }
}
function enter(ev, p) {
  hover.value = p.id
  showTooltip(ev, p.acronym, [p.titleText, period(p), p.lfvEc ? `EU funding to LFV ${money(p.lfvEc)}` : ''].filter(Boolean), flagshipColor(p.primaryFlagship))
}
function leave() { hover.value = null; hideTooltip() }
function open(p) { hideTooltip(); router.push(`/project/${p.id}`) }

let ro
onMounted(() => {
  ro = new ResizeObserver(([e]) => { W.value = Math.max(820, Math.floor(e.contentRect.width)) })
  ro.observe(wrap.value)
})
onBeforeUnmount(() => { ro?.disconnect(); hideTooltip() })
</script>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; margin-bottom: 12px; }
.seg { display: inline-flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); }
.seg button { border: none; background: none; padding: 6px 12px; cursor: pointer; color: var(--text-2); font-size: 0.85rem; }
.seg button.active { background: var(--accent-soft); color: var(--text); font-weight: 600; }
.chart { padding: 8px 12px; overflow-x: auto; }
.tl { display: block; font-family: var(--font); }
.period { fill: var(--surface-2); }
.period-label { font-size: 11px; fill: var(--text-2); font-weight: 600; }
.grid line { stroke: var(--grid); stroke-width: 1; }
.grid .year { font-size: 11px; fill: var(--text-3); }
.grid .today { stroke: var(--accent); stroke-dasharray: 3 3; }
.today-label { font-size: 10px; fill: var(--accent); }
.ghead { font-size: 12.5px; font-weight: 650; fill: var(--text); }
.gline { stroke: var(--border); }
.edge { fill: none; stroke: var(--text-3); stroke-width: 1.3; opacity: 0.8; }
.edge.hi { stroke: var(--text); stroke-width: 2; opacity: 1; }
.edge.dim { opacity: 0.15; }
.row { cursor: pointer; }
.row .hit { fill: transparent; }
.row:hover .hit { fill: var(--surface-2); }
.rlabel { font-size: 12px; fill: var(--text); }
.ext { font-size: 10.5px; fill: var(--text-3); font-style: italic; }
.bar { stroke: var(--surface); stroke-width: 1; }
.bar.ongoing { opacity: 0.75; }
.row.dim { opacity: 0.25; }
</style>
