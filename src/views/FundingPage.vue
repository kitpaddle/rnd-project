<template>
  <div class="page">
    <PageHead :title="L('Funding')" :stats="headStats"><span v-html="L(INTRO)" /></PageHead>


    <section class="card pad">
      <div class="head-row">
        <h2>{{ L(viewTitle) }}</h2>
        <div class="toolbar">
          <ColorLens v-if="view !== 'programme'" class="inline lens-right" />
          <div class="seg" role="group" :aria-label="L('Chart')">
            <button v-for="v in views" :key="v.id" :class="{ active: view === v.id }" @click="view = v.id">{{ L(v.label) }}</button>
          </div>
        </div>
      </div>
      <p v-if="view === 'scatter'" class="small muted">{{ L('Circle area = EU funding for the whole project. {n} Wave 1 projects are not shown because CORDIS reports no EU contribution to LFV for them ({list}).', { n: missing.length, list: missing.map((p) => p.acronym).join(', ') }) }}</p>
      <p v-else class="small muted">{{ L(viewNote) }}</p>
      <div ref="wrap" class="sc-wrap">
        <!-- over time: stacked bars per year, by theme -->
        <svg v-if="view === 'time'" :width="W" :height="TH" role="img" :aria-label="L('EU funding to LFV per year, by theme')">
          <g class="axis">
            <g v-for="v in timeTicks" :key="'t' + v">
              <line :x1="TM.l" :x2="W - TM.r" :y1="ty(v)" :y2="ty(v)" />
              <text :x="TM.l - 8" :y="ty(v) + 4" text-anchor="end">{{ money(v) }}</text>
            </g>
            <text v-for="b in timeBars" :key="'yl' + b.year" :x="tx(b.year) + tbw / 2" :y="TH - TM.b + 16" text-anchor="middle">{{ b.year }}</text>
          </g>
          <g v-for="b in timeBars" :key="b.year" :class="{ future: b.future }">
            <rect v-for="sg in b.segs" :key="sg.theme" class="seg-rect" :x="tx(b.year)" :y="ty(sg.y1)" :width="tbw" :height="Math.max(0, ty(sg.y0) - ty(sg.y1))"
              :fill="themeFill(sg.theme)" :rx="sg.top ? 3 : 0"
              @mouseenter="(e) => showTooltip(e, `${b.year} · ${t(themeById[sg.theme].short || themeById[sg.theme].name)}`, [money(sg.value), sg.names], themeColor(sg.theme))"
              @mousemove="moveTooltip" @mouseleave="hideTooltip" />
            <text :x="tx(b.year) + tbw / 2" :y="ty(b.total) - 6" text-anchor="middle" class="blabel">{{ money(b.total) }}</text>
          </g>
        </svg>
        <!-- horizontal bars: by theme / by programme / top projects -->
        <svg v-else-if="view !== 'scatter'" :width="W" :height="hbarsH" role="img" :aria-label="L(viewTitle)">
          <g v-for="(b, i) in hbars" :key="b.key" class="hb" :class="{ link: b.to }" :transform="`translate(0,${HM.t + i * HROW})`"
            @mouseenter="(e) => showTooltip(e, b.label, b.tip, b.color)" @mousemove="moveTooltip" @mouseleave="hideTooltip"
            @click="b.to && $router.push(b.to)">
            <rect x="0" :width="W" :height="HROW" class="hb-hit" />
            <text :x="HM.l - 10" :y="HROW / 2 + 4" text-anchor="end" class="hb-name">{{ b.label }}</text>
            <rect :x="HM.l" :y="(HROW - HBAR) / 2" :width="Math.max(2, hx(b.value) - HM.l)" :height="HBAR" rx="3" :fill="b.fill" />
            <text :x="hx(b.value) + 8" :y="HROW / 2 + 4" class="hb-val">{{ money(b.value) }}<tspan class="hb-sub" dx="6">{{ b.sub }}</tspan></text>
          </g>
        </svg>
        <svg v-else :width="W" :height="H" role="img" :aria-label="L('Scatter plot of project EU funding against LFV share')">
          <g class="axis">
            <g v-for="v in xTicks" :key="'x' + v">
              <line :x1="x(v)" :x2="x(v)" :y1="M.t" :y2="H - M.b" />
              <text :x="x(v)" :y="H - M.b + 16" text-anchor="middle">{{ money(v) }}</text>
            </g>
            <g v-for="v in yTicks" :key="'y' + v">
              <line :x1="M.l" :x2="W - M.r" :y1="y(v)" :y2="y(v)" />
              <text :x="M.l - 8" :y="y(v) + 4" text-anchor="end">{{ Math.round(v * 100) }}%</text>
            </g>
            <text :x="(M.l + W - M.r) / 2" :y="H - 4" text-anchor="middle" class="atitle">{{ L('EU funding for the whole project (log scale)') }}</text>
            <text :x="14" :y="(M.t + H - M.b) / 2" text-anchor="middle" class="atitle" :transform="`rotate(-90 14 ${(M.t + H - M.b) / 2})`">{{ L('LFV share') }}</text>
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
      <h2>{{ L('All projects') }}</h2>
      <p class="small muted">{{ L('Click a column header to sort.') }}</p>
      <div class="tbl-wrap">
        <table class="tbl small">
          <thead>
            <tr>
              <th v-for="c in cols" :key="c.key" :class="{ num: c.num, sorted: sortKey === c.key }" @click="setSort(c.key)">
                {{ L(c.label) }}<span v-if="sortKey === c.key">{{ sortDir > 0 ? ' ▲' : ' ▼' }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in rows" :key="p.id" @click="$router.push(`/project/${p.id}`)">
              <td><span class="dot" :style="{ background: markColor(p) }" /> <strong>{{ p.acronym }}</strong></td>
              <td>{{ years(p) }}</td>
              <td>{{ programmeGroupById[p.group].short }}<span v-if="p.trv" class="tiny muted" :title="L('Also co-funded by Trafikverket')"> + TRV</span></td>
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
      <p class="tiny muted">{{ L(TABLE_NOTE, { c: cofunded.length, t: trvOnly.length }) }}</p>
    </section>
  </div>
</template>

<script setup>
import { L } from '../lib/i18n.js'
const TABLE_NOTE = `Total cost includes the partners' own co-funding and is not yet published for the newest SESAR 3 projects. "–" for LFV means CORDIS reports no EU contribution to LFV (seven Wave 1 projects). {c} of the EU projects were also co-funded nationally by Trafikverket (marked TRV). The {t} projects funded only by Trafikverket are not listed here – see their project pages.`
const INTRO = `How big each project was, and how big LFV's part of it was. Project size is the EU funding for the whole project (comparable across all programmes); LFV's share is the EU funding to LFV divided by that. Large projects are to the right; projects where LFV had a large role are high up.`
import PageHead from '../components/PageHead.vue'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { scaleLog, scaleLinear, scaleSqrt } from 'd3'
import { projects, programmeGroups, programmeGroupById, stats, themes, themeById, themeColor, t } from '../lib/data.js'
import { lens } from '../lib/lens.js'
import { TODAY } from '../lib/data.js'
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
  showTooltip(e, p.acronym, [p.titleText, period(p), `${L('Project EU funding')} ${money(p.ecMax)}`, `${L('To LFV')} ${money(p.lfvEc)} (${pct(p.lfvShare)})`], markColor(p))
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
const sortKey = ref('ecMax')
const sortDir = ref(-1)
const setSort = (k) => { if (sortKey.value === k) sortDir.value *= -1; else { sortKey.value = k; sortDir.value = k === 'acronym' ? 1 : -1 } }
const rows = computed(() => [...euProjects].sort((a, b) => {
  const va = a[sortKey.value] ?? -1, vb = b[sortKey.value] ?? -1
  return (typeof va === 'string' ? va.localeCompare(vb) : va - vb) * sortDir.value
}))

// ---------- view toggle ----------
const views = [
  { id: 'time', label: 'Over time', title: 'EU funding to LFV per year', note: `Each project's EU funding to LFV is spread evenly over its duration and stacked by theme. Years after the current year are planned funding of ongoing projects (lighter).` },
  { id: 'scatter', label: 'Size vs. share', title: "Project size vs. LFV's share" },
  { id: 'theme', label: 'By theme', title: 'EU funding to LFV by theme', note: `Total EU funding to LFV per theme, with the number of EU projects. Use Highlight theme to pick out themes.` },
  { id: 'programme', label: 'By programme', title: 'EU funding to LFV by programme', note: `Total EU funding to LFV per programme, with the number of projects and LFV's average share of each project's EU funding. Trafikverket-funded projects have no EU figures and are not included.` },
  { id: 'top', label: 'Top projects', title: 'Projects with the most EU funding to LFV', note: `The 15 projects with the largest EU funding to LFV. Click a bar to open the project.` },
]
const view = ref('time')
const viewDef = computed(() => views.find((v) => v.id === view.value))
const viewTitle = computed(() => viewDef.value.title)
const viewNote = computed(() => viewDef.value.note ?? '')
const themeFill = (id) => (lens.themes.length && !lens.themes.includes(id) ? 'var(--off)' : themeColor(id))
const withLfv = euProjects.filter((p) => p.lfvEc)
const nProj = (n) => (n === 1 ? L('1 project') : L('{n} projects', { n }))

const TODAY_YEAR = TODAY.getFullYear()
// over time: spread each project's LFV funding over its days, per calendar year
const timeData = (() => {
  const by = {}
  for (const p of withLfv) {
    const s = p.start.getTime(), e = (p.end ?? p.start).getTime(), span = Math.max(1, e - s)
    for (let yv = p.start.getFullYear(); yv <= (p.end ?? p.start).getFullYear(); yv++) {
      const a = Math.max(s, Date.UTC(yv, 0, 1)), b = Math.min(e, Date.UTC(yv + 1, 0, 1))
      if (b <= a) continue
      const v = p.lfvEc * (b - a) / span
      const row = (by[yv] ??= {})
      const cell = (row[p.theme] ??= { value: 0, ps: [] })
      cell.value += v; cell.ps.push(p.acronym)
    }
  }
  const years = Object.keys(by).map(Number).sort((a, b) => a - b)
  return years.map((yv) => {
    let acc = 0
    const segs = themes.filter((th) => by[yv][th.id]).map((th) => {
      const c = by[yv][th.id]; const y0 = acc; acc += c.value
      return { theme: th.id, value: c.value, y0, y1: acc, names: c.ps.join(', ') }
    })
    if (segs.length) segs[segs.length - 1].top = true
    return { year: yv, total: acc, segs, future: yv > TODAY_YEAR }
  })
})()
const TH = 420
const TM = { t: 24, r: 16, b: 30, l: 64 }
const timeBars = timeData
const tMax = Math.max(...timeData.map((b) => b.total))
const tys = scaleLinear().domain([0, tMax * 1.08]).range([TH - TM.b, TM.t]).nice()
const ty = (v) => tys(v)
const timeTicks = tys.ticks(5)
const tstep = computed(() => (W.value - TM.l - TM.r) / timeData.length)
const tbw = computed(() => Math.max(8, tstep.value - 10))
const tx = (yv) => TM.l + (yv - timeData[0].year) * tstep.value + 5

// horizontal bar views
const HROW = 30, HBAR = 16
const HM = { t: 4, l: 190, r: 210 }
const hbars = computed(() => {
  if (view.value === 'theme') {
    return themes.map((th) => {
      const ps = withLfv.filter((p) => p.theme === th.id)
      const value = ps.reduce((s2, p) => s2 + p.lfvEc, 0)
      return { key: th.id, label: t(th.short) || t(th.name), value, fill: themeFill(th.id), color: themeColor(th.id), sub: nProj(ps.length),
        tip: [`${money(value)} ${L('to LFV')}`, nProj(ps.length), ps.sort((a, b) => b.lfvEc - a.lfvEc).slice(0, 6).map((p) => p.acronym).join(', ')] }
    }).filter((b) => b.value).sort((a, b) => b.value - a.value)
  }
  if (view.value === 'programme') {
    return programmeGroups.filter((g) => g.id !== 'trv').map((g) => {
      const ps = withLfv.filter((p) => p.group === g.id)
      const value = ps.reduce((s2, p) => s2 + p.lfvEc, 0)
      const shares = ps.filter((p) => p.lfvShare).map((p) => p.lfvShare)
      const avg = shares.length ? shares.reduce((a, b) => a + b, 0) / shares.length : null
      const sub = `${nProj(ps.length)} · ${L('avg. share {p}', { p: pct(avg) })}`
      return { key: g.id, label: g.label, value, fill: 'var(--accent)', color: 'var(--accent)', sub, tip: [`${money(value)} ${L('to LFV')}`, sub] }
    }).filter((b) => b.value).sort((a, b) => b.value - a.value)
  }
  if (view.value === 'top') {
    return [...withLfv].sort((a, b) => b.lfvEc - a.lfvEc).slice(0, 15).map((p) => ({
      key: p.id, label: p.acronym, value: p.lfvEc, fill: markColor(p), color: themeColor(p.theme), sub: pct(p.lfvShare), to: `/project/${p.id}`,
      tip: [p.titleText, period(p), `${L('To LFV')} ${money(p.lfvEc)} (${pct(p.lfvShare)})`, `${L('Project EU funding')} ${money(p.ecMax)}`] }))
  }
  return []
})
const hbarsH = computed(() => HM.t * 2 + hbars.value.length * HROW)
const hMax = computed(() => Math.max(1, ...hbars.value.map((b) => b.value)))
const hx = (v) => HM.l + (v / hMax.value) * (W.value - HM.l - HM.r)

let ro
onMounted(() => {
  ro = new ResizeObserver(([e]) => { W.value = Math.max(640, Math.floor(e.contentRect.width)) })
  ro.observe(wrap.value)
})
onBeforeUnmount(() => { ro?.disconnect(); hideTooltip() })

// key figures shown top right
const headStats = [
  { num: money(totalProject), label: L('EU funding, {n} EU projects', { n: euProjects.length }) },
  { num: money(stats.lfvEc), label: L('to LFV ({p})', { p: pct(stats.lfvEc / totalProject) }) },
  { num: money(stats.lfvEc / euProjects.filter((p) => p.lfvEc).length), label: L('average to LFV per project'), title: L('EU funding to LFV divided by the EU projects where CORDIS reports an LFV contribution') },
  { num: cofunded.length, label: L('also co-funded by Trafikverket') },
]
</script>

<style scoped>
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
.toolbar { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; justify-content: flex-end; margin-left: auto; }
.head-row { margin-bottom: 8px; }
.lens-right { flex: 0 1 auto; }
.lens-right :deep(.lbl) { display: none; }
.seg { display: inline-flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); flex-wrap: wrap; }
.seg button { border: none; background: none; padding: 6px 12px; cursor: pointer; color: var(--text-2); font-size: 0.85rem; }
.seg button.active { background: var(--accent-soft); color: var(--text); font-weight: 600; }
.seg-rect { stroke: var(--surface); stroke-width: 2; }
.seg-rect:hover { stroke: var(--text); }
.future .seg-rect { opacity: 0.45; }
.blabel { font-size: 10.5px; fill: var(--text-2); }
.hb-hit { fill: transparent; }
.hb:hover .hb-hit { fill: var(--surface-2); }
.hb.link { cursor: pointer; }
.hb-name { font-size: 12px; fill: var(--text); }
.hb-val { font-size: 12px; fill: var(--text); font-variant-numeric: tabular-nums; }
.hb-sub { fill: var(--text-3); font-size: 11px; }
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
</style>
