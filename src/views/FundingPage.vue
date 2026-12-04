<template>
  <div class="page">
    <header class="page-head">
      <h1>Funding</h1>
      <p>How big each project was, and how big LFV's part of it was. Project size is the EU funding for the whole project
        (comparable across all programmes); LFV's share is the EU funding to LFV divided by that. Large projects are to the right;
        projects where LFV had a large role are high up.</p>
    </header>

    <section class="tiles">
      <div class="tile card"><div class="tile-num">{{ money(totalProject) }}</div><div class="tile-lbl">EU funding for all {{ euProjects.length }} EU projects</div></div>
      <div class="tile card"><div class="tile-num">{{ money(stats.lfvEc) }}</div><div class="tile-lbl">of which to LFV ({{ pct(stats.lfvEc / totalProject) }})</div></div>
      <div class="tile card"><div class="tile-num">{{ pct(median) }}</div><div class="tile-lbl">median LFV share per project</div></div>
      <div class="tile card"><div class="tile-num">{{ top.acronym }}</div><div class="tile-lbl">largest LFV share ({{ pct(top.lfvShare) }})</div></div>
    </section>

    <section class="card pad">
      <div class="head-row">
        <h2>Project size vs. LFV's share</h2>

      </div>
      <ColorLens />
      <p class="small muted">Circle area = EU funding for the whole project. {{ missing.length }} Wave 1 projects are not shown because CORDIS reports no EU contribution to LFV for them ({{ missing.map((p) => p.acronym).join(', ') }}).</p>
      <div ref="wrap" class="sc-wrap">
        <svg :width="W" :height="H" role="img" aria-label="Scatter plot of project EU funding against LFV share">
          <g class="axis">
            <g v-for="v in xTicks" :key="'x' + v">
              <line :x1="x(v)" :x2="x(v)" :y1="M.t" :y2="H - M.b" />
              <text :x="x(v)" :y="H - M.b + 16" text-anchor="middle">{{ money(v) }}</text>
            </g>
            <g v-for="v in yTicks" :key="'y' + v">
              <line :x1="M.l" :x2="W - M.r" :y1="y(v)" :y2="y(v)" />
              <text :x="M.l - 8" :y="y(v) + 4" text-anchor="end">{{ Math.round(v * 100) }}%</text>
            </g>
            <text :x="(M.l + W - M.r) / 2" :y="H - 4" text-anchor="middle" class="atitle">EU funding for the whole project (log scale)</text>
            <text :x="14" :y="(M.t + H - M.b) / 2" text-anchor="middle" class="atitle" :transform="`rotate(-90 14 ${(M.t + H - M.b) / 2})`">LFV share</text>
          </g>
          <g v-for="p in plotted" :key="p.id" class="pt" :class="{ dim: hover && hover !== p.id }"
            @mouseenter="(e) => enter(e, p)" @mousemove="moveTooltip" @mouseleave="leave" @click="$router.push(`/project/${p.id}`)">
            <circle :cx="x(p.ecMax)" :cy="y(p.lfvShare)" :r="r(p.ecMax)" :fill="markColor(p)" :class="{ off: isDimmed(p) }" />
            <text v-if="labelPos[p.id]" :x="labelPos[p.id].x" :y="labelPos[p.id].y" :text-anchor="labelPos[p.id].anchor" class="plabel">{{ p.acronym }}</text>
          </g>
        </svg>
      </div>
    </section>

    <section class="card pad">
      <h2>All projects</h2>
      <p class="small muted">Click a column header to sort.</p>
      <div class="tbl-wrap">
        <table class="tbl small">
          <thead>
            <tr>
              <th v-for="c in cols" :key="c.key" :class="{ num: c.num, sorted: sortKey === c.key }" @click="setSort(c.key)">
                {{ c.label }}<span v-if="sortKey === c.key">{{ sortDir > 0 ? ' ▲' : ' ▼' }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in rows" :key="p.id" @click="$router.push(`/project/${p.id}`)">
              <td><span class="dot" :style="{ background: markColor(p) }" /> <strong>{{ p.acronym }}</strong></td>
              <td>{{ years(p) }}</td>
              <td>{{ programmeGroupById[p.group].short }}<span v-if="p.trv" class="tiny muted" title="Also co-funded by Trafikverket"> + TRV</span></td>
              <td class="num">{{ money(p.totalCost) }}</td>
              <td class="num">{{ money(p.ecMax) }}</td>
              <td class="num">{{ p.lfvEc ? money(p.lfvEc) : '–' }}</td>
              <td class="num share-cell">
                <span class="sbar"><span :style="{ width: Math.min(100, (p.lfvShare || 0) * 100 * 2.5) + '%' }" /></span>
                {{ pct(p.lfvShare) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="tiny muted">Total cost includes the partners' own co-funding and is not yet published for the newest SESAR 3 projects.
        "–" for LFV means CORDIS reports no EU contribution to LFV (seven Wave 1 projects).
        {{ cofunded.length }} of the EU projects were also co-funded nationally by Trafikverket (marked TRV).
        The {{ trvOnly.length }} projects funded only by Trafikverket are not listed here – see their project pages.</p>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { scaleLog, scaleLinear, scaleSqrt } from 'd3'
import { projects, programmeGroupById, stats } from '../lib/data.js'
import { markColor, isDimmed } from '../lib/lens.js'
import ColorLens from '../components/ColorLens.vue'
import { money, pct, years, period } from '../lib/format.js'
import { showTooltip, moveTooltip, hideTooltip } from '../lib/tooltip.js'

// biggest circles first so smaller ones are drawn on top
// EU-funded projects only: Trafikverket-funded projects have national funding in SEK and no EU figures
const euProjects = projects.filter((p) => p.group !== 'trv')
const trvOnly = projects.filter((p) => p.group === 'trv')
const cofunded = euProjects.filter((p) => p.trv)
const plotted = euProjects.filter((p) => p.lfvShare).sort((a, b) => b.ecMax - a.ecMax)
const missing = euProjects.filter((p) => !p.lfvEc)
const totalProject = euProjects.reduce((s, p) => s + (p.ecMax || 0), 0)
const shares = plotted.map((p) => p.lfvShare).sort((a, b) => a - b)
const median = shares[Math.floor(shares.length / 2)]
const top = plotted.reduce((a, b) => (b.lfvShare > a.lfvShare ? b : a))

// label the projects that matter most for LFV: biggest shares and biggest amounts
const labelled = new Set([
  ...[...plotted].sort((a, b) => b.lfvShare - a.lfvShare).slice(0, 7),
  ...[...plotted].sort((a, b) => b.lfvEc - a.lfvEc).slice(0, 6),
].map((p) => p.id))

const wrap = ref(null)
const W = ref(1100)
const H = 480
const M = { t: 12, r: 70, b: 42, l: 56 }
const xDomain = [Math.min(...plotted.map((p) => p.ecMax)) * 0.8, Math.max(...plotted.map((p) => p.ecMax)) * 1.15]
const yMax = Math.ceil((top.lfvShare + 0.02) * 20) / 20
const xs = computed(() => scaleLog().domain(xDomain).range([M.l, W.value - M.r]))
const ys = scaleLinear().domain([0, yMax]).range([H - M.b, M.t])
const rs = scaleSqrt().domain([0, Math.max(...plotted.map((p) => p.ecMax))]).range([3, 22])
const x = (v) => xs.value(v)
const y = (v) => ys(v)
const r = (v) => rs(v)
const xTicks = [3e5, 1e6, 3e6, 1e7, 3e7].filter((v) => v >= xDomain[0] && v <= xDomain[1])
const yTicks = ys.ticks(6)

// simple collision avoidance: try right, left, above, below
const labelPos = computed(() => {
  const placed = [], out = {}
  const ids = plotted.filter((p) => labelled.has(p.id)).sort((a, b) => b.lfvShare - a.lfvShare)
  for (const p of ids) {
    const cx = x(p.ecMax), cy = y(p.lfvShare), rr = r(p.ecMax), w = p.acronym.length * 6.6
    const opts = [
      { x: cx + rr + 4, y: cy + 4, anchor: 'start', box: [cx + rr + 4, cy - 7, w, 13] },
      { x: cx - rr - 4, y: cy + 4, anchor: 'end', box: [cx - rr - 4 - w, cy - 7, w, 13] },
      { x: cx, y: cy - rr - 5, anchor: 'middle', box: [cx - w / 2, cy - rr - 17, w, 13] },
      { x: cx, y: cy + rr + 13, anchor: 'middle', box: [cx - w / 2, cy + rr + 1, w, 13] },
    ]
    const hit = (b) => placed.some((q) => b[0] < q[0] + q[2] && q[0] < b[0] + b[2] && b[1] < q[1] + q[3] && q[1] < b[1] + b[3])
    const o = opts.find((o) => !hit(o.box)) || opts[0]
    placed.push(o.box); out[p.id] = o
  }
  return out
})
const hover = ref(null)
function enter(e, p) {
  hover.value = p.id
  showTooltip(e, p.acronym, [p.titleText, period(p), `Project EU funding ${money(p.ecMax)}`, `To LFV ${money(p.lfvEc)} (${pct(p.lfvShare)})`], markColor(p))
}
function leave() { hover.value = null; hideTooltip() }

const cols = [
  { key: 'acronym', label: 'Project' },
  { key: 'start', label: 'Years' },
  { key: 'group', label: 'Programme' },
  { key: 'totalCost', label: 'Total cost', num: true },
  { key: 'ecMax', label: 'EU funding, project', num: true },
  { key: 'lfvEc', label: 'EU funding, LFV', num: true },
  { key: 'lfvShare', label: 'LFV share', num: true },
]
const sortKey = ref('lfvShare')
const sortDir = ref(-1)
const setSort = (k) => { if (sortKey.value === k) sortDir.value *= -1; else { sortKey.value = k; sortDir.value = k === 'acronym' ? 1 : -1 } }
const rows = computed(() => [...euProjects].sort((a, b) => {
  const va = a[sortKey.value] ?? -1, vb = b[sortKey.value] ?? -1
  return (typeof va === 'string' ? va.localeCompare(vb) : va - vb) * sortDir.value
}))

let ro
onMounted(() => {
  ro = new ResizeObserver(([e]) => { W.value = Math.max(640, Math.floor(e.contentRect.width)) })
  ro.observe(wrap.value)
})
onBeforeUnmount(() => { ro?.disconnect(); hideTooltip() })
</script>

<style scoped>
.tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px; }
.tile { padding: 14px 16px; }
.tile-num { font-size: 1.5rem; font-weight: 750; letter-spacing: -0.02em; }
.tile-lbl { color: var(--text-2); font-size: 0.82rem; }
.pad { padding: 16px 18px; margin-bottom: 18px; }
.head-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.sc-wrap { overflow-x: auto; }
svg { display: block; font-family: var(--font); }
.axis line { stroke: var(--grid); }
.axis text { font-size: 11px; fill: var(--text-3); }
.axis .atitle { fill: var(--text-2); font-size: 11.5px; }
.pt { cursor: pointer; }
.pt circle { fill-opacity: 0.85; stroke: var(--surface); stroke-width: 2; }
.pt:hover circle { stroke: var(--text); }
.pt.dim { opacity: 0.25; }
.pt circle.off { fill-opacity: 0.5; }
.plabel { font-size: 11px; fill: var(--text); paint-order: stroke; stroke: var(--surface); stroke-width: 3px; pointer-events: none; }
.tbl-wrap { overflow-x: auto; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { padding: 6px 8px; border-bottom: 1px solid var(--border); text-align: left; white-space: nowrap; }
.tbl th { color: var(--text-2); font-weight: 600; cursor: pointer; user-select: none; }
.tbl th.sorted { color: var(--text); }
.tbl tbody tr { cursor: pointer; }
.tbl tbody tr:hover td { background: var(--surface-2); }
.num { text-align: right !important; font-variant-numeric: tabular-nums; }
.share-cell { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.sbar { width: 80px; height: 6px; background: var(--surface-2); border-radius: 3px; overflow: hidden; display: inline-block; }
.sbar span { display: block; height: 100%; background: var(--accent); }
@media (max-width: 900px) { .tiles { grid-template-columns: repeat(2, 1fr); } }
</style>
