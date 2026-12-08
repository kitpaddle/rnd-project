<template>
  <div class="page">
    <PageHead :title="L('Project network')" :stats="headStats"><span v-html="L(INTRO)" /></PageHead>

    <div class="toolbar">
      <label class="arrange small"><span class="muted">{{ L('Arrange') }}</span>
        <select v-model="layoutMode" class="input" :aria-label="L('Arrange projects')">
          <option v-for="m in modes" :key="m.id" :value="m.id" :title="L(m.title)">{{ L(m.label) }}</option>
        </select>
      </label>
      <label class="check small"><input v-model="showStandalone" type="checkbox" /> {{ L('Unlinked projects') }} ({{ standaloneCount }})</label>
      <ColorLens class="inline">
          <span><svg width="26" height="10"><path d="M1 5 H24" stroke="var(--text-3)" stroke-width="1.5" /></svg>{{ L('builds on') }}</span>
          <span><svg width="26" height="10"><path d="M1 5 H24" stroke="var(--text-3)" stroke-width="1.5" stroke-dasharray="4 3" /></svg>{{ L('related') }}</span>
      </ColorLens>
    </div>

    <div ref="wrap" class="net card">
      <svg ref="svgEl" :width="W" :height="H" role="img" :aria-label="L('Network of LFV research projects')">
        <defs>
          <marker id="net-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="var(--text-3)" />
          </marker>
        </defs>
        <g :transform="zoomT">
          <g v-if="layoutMode === 'lanes'" class="guide">
            <rect x="0" y="0" :width="LANE_GUTTER - 14" :height="H" class="gutter" />
            <g v-for="(th, i) in themes" :key="th.id">
              <line v-if="i" :x1="0" :x2="W" :y1="laneTop(i)" :y2="laneTop(i)" class="lane-sep" />
              <text x="12" :y="laneTop(i) + laneH / 2 + 4" class="tlabel"><title>{{ t(th.name) }}</title>{{ t(th.short) || t(th.name) }}</text>
            </g>
          </g>
          <g v-if="layoutMode === 'year' || layoutMode === 'lanes'" class="guide">
            <g v-for="yr in years" :key="yr">
              <line :x1="yearX(yr)" :x2="yearX(yr)" :y1="22" :y2="H - 6" />
              <text :x="yearX(yr) + 4" y="16">{{ yr }}</text>
            </g>
          </g>
          <g v-if="layoutMode === 'theme'" class="guide">
            <text v-for="c in themeCentres" :key="c.id" :x="c.x" :y="c.y - 125" text-anchor="middle" class="tlabel">{{ c.label }}</text>
          </g>
          <line v-for="e in links" :key="e.key" :x1="e.source.x" :y1="e.source.y" :x2="ex(e)" :y2="ey(e)"
            class="edge" :class="[e.kind, { dim: hover && !isNbrEdge(e), cross: !hover && ((layoutMode === 'theme' && e.source.p.theme !== e.target.p.theme) || layoutMode === 'sdo' || layoutMode === 'coord') }]" :marker-end="e.kind === 'lineage' ? 'url(#net-arrow)' : null" />
          <g v-for="n in nodes" :key="n.id" class="node" :class="{ dim: hover && !nbrs.has(n.id) }" :transform="`translate(${n.x},${n.y})`"
            @mouseenter="(ev) => enter(ev, n)" @mousemove="moveTooltip" @mouseleave="leave" @click="open(n)" :data-id="n.id">
            <circle :r="n.r" :fill="markColor(n.p)" :class="{ off: isDimmed(n.p) }" />
            <text :y="n.r + 12" text-anchor="middle" class="nlabel">{{ n.p.acronym }}</text>
          </g>
          <g v-if="anchors.length" class="anchors">
            <g v-for="a in anchors" :key="a.id" :transform="`translate(${a.x},${a.y})`"
              @mouseenter="(ev) => showTooltip(ev, a.full, [a.note])" @mousemove="moveTooltip" @mouseleave="hideTooltip">
              <rect :x="-a.w / 2" y="-11" :width="a.w" height="22" rx="11" />
              <text text-anchor="middle" y="4">{{ a.label }}</text>
            </g>
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { L } from '../lib/i18n.js'
const INTRO = `Each circle is a project, sized by EU funding to LFV and coloured by theme (click a theme to highlight it). Arrows show that one project built on another; dashed lines show thematically related projects. Arrange them by start year, by year and theme, by theme, around the Master Plan SDOs, or by the organisation that coordinated them. Drag to rearrange, scroll to zoom, click to open a project.`
import PageHead from '../components/PageHead.vue'
import { ref, shallowRef, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide, forceX, forceY, select, zoom, drag } from 'd3'
import { projects, lineageEdges, relatedEdges, themes, sdos, t } from '../lib/data.js'
import { markColor, isDimmed } from '../lib/lens.js'
import ColorLens from '../components/ColorLens.vue'
import { period, money } from '../lib/format.js'
import { showTooltip, moveTooltip, hideTooltip } from '../lib/tooltip.js'

const router = useRouter()
const wrap = ref(null)
const svgEl = ref(null)
const W = ref(1100)
const H = 680
const showStandalone = ref(false)
const layoutMode = ref('lanes')
const modes = [
  { id: 'year', label: 'By start year', title: 'Left to right by start date' },
  { id: 'lanes', label: 'Year × theme', title: 'Start date left to right, one lane per theme' },
  { id: 'theme', label: 'By theme', title: 'One cluster per theme' },
  { id: 'sdo', label: 'Around SDOs', title: 'Projects pulled towards the Master Plan SDOs they contribute to' },
  { id: 'coord', label: 'By coordinator', title: 'Grouped by the organisation that led the project' },
  { id: 'free', label: 'Free', title: 'Links only' },
]

// --- arrangement guides ---
const yearsAll = projects.map((p) => p.start.getFullYear())
const years = Array.from({ length: Math.max(...yearsAll) - Math.min(...yearsAll) + 2 }, (_, i) => Math.min(...yearsAll) + i)
const LANE_GUTTER = 160
const plotLeft = computed(() => (layoutMode.value === 'lanes' ? LANE_GUTTER : 60))
const yearX = (yr) => plotLeft.value + ((yr - years[0]) / (years.length - 1)) * (W.value - plotLeft.value - 60)
const dateX = (d) => yearX(d.getFullYear() + d.getMonth() / 12)
const themeCentres = computed(() => {
  const cols = 4, rows = Math.ceil(themes.length / cols), cw = W.value / cols, ch = H / rows
  return themes.map((th, i) => ({ id: th.id, label: t(th.name), x: cw * (i % cols) + cw / 2, y: ch * Math.floor(i / cols) + ch / 2, h: ch }))
})
const centreOf = (id) => themeCentres.value.find((c) => c.id === id)
const LANE_TOP = 26
const laneH = (H - LANE_TOP) / themes.length
const laneTop = (i) => LANE_TOP + i * laneH
const laneY = (id) => laneTop(themes.findIndex((th) => th.id === id)) + laneH / 2

// --- anchor layouts: SDOs or lead organisations on an ellipse; projects pulled towards theirs ---
const TOP_COORD = 7
const coordCounts = {}
for (const p of projects) if (p.coordinator) coordCounts[p.coordinator] = (coordCounts[p.coordinator] || 0) + 1
const topCoord = Object.entries(coordCounts).sort((a, b) => b[1] - a[1]).slice(0, TOP_COORD).map(([name]) => name)
const anchorDefs = {
  sdo: [
    ...sdos.map((s) => ({ id: s.id, label: `SDO ${s.number}`, full: `SDO ${s.number} – ${t(s.name)}`, has: (p) => p.derived.sdos.includes(s.id) })),
    { id: 'none', label: L('No SDO link'), full: L('Projects not linked to any SDO'), has: (p) => !p.derived.sdos.length },
  ],
  coord: [
    ...topCoord.map((name) => ({ id: name, label: name, full: L('Coordinated by {name}', { name }), has: (p) => p.coordinator === name })),
    { id: 'other', label: L('Other coordinators'), full: L('Coordinated by organisations leading fewer LFV projects'), has: (p) => !topCoord.includes(p.coordinator) },
  ],
}
const anchors = computed(() => {
  const defs = anchorDefs[layoutMode.value]
  if (!defs) return []
  const cx = W.value / 2, cy = H / 2, rx = W.value / 2 - 90, ry = H / 2 - 22
  return defs.map((a, i) => {
    const ang = -Math.PI / 2 + (i / defs.length) * 2 * Math.PI
    const n = projects.filter(a.has).length
    return { ...a, note: n === 1 ? L('1 project') : L('{n} projects', { n }), x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang), w: Math.max(52, a.label.length * 7 + 18) }
  })
})
// mean of the project's anchors, pulled towards the centre so the anchor labels sit outside their cluster
function anchorTarget(p) {
  const hits = anchors.value.filter((a) => a.has(p))
  const x = hits.reduce((s, a) => s + a.x, 0) / hits.length, y = hits.reduce((s, a) => s + a.y, 0) / hits.length
  return { x: x + (W.value / 2 - x) * 0.36, y: y + (H / 2 - y) * 0.36 }
}

function applyLayout() {
  if (!sim) return
  const m = layoutMode.value
  const link = sim.force('link')
  if (m === 'year') {
    sim.force('x', forceX((d) => dateX(d.p.start)).strength(0.9))
      .force('y', forceY(H / 2).strength(0.06))
      .force('charge', forceManyBody().strength(-160))
      .force('center', null)
    link.strength(0.15)
  } else if (m === 'lanes') {
    sim.force('x', forceX((d) => dateX(d.p.start)).strength(0.9))
      .force('y', forceY((d) => laneY(d.p.theme)).strength(0.7))
      .force('charge', forceManyBody().strength(-30))
      .force('center', null)
    link.strength(0)
  } else if (m === 'sdo' || m === 'coord') {
    sim.force('x', forceX((d) => anchorTarget(d.p).x).strength(0.3))
      .force('y', forceY((d) => anchorTarget(d.p).y).strength(0.3))
      .force('charge', forceManyBody().strength(-50))
      .force('center', null)
    link.strength(0)
  } else if (m === 'theme') {
    sim.force('x', forceX((d) => centreOf(d.p.theme).x).strength(0.35))
      .force('y', forceY((d) => centreOf(d.p.theme).y + 10).strength(0.35))
      .force('charge', forceManyBody().strength(-60))
      .force('center', null)
    link.strength(0.02)
  } else {
    sim.force('x', forceX(W.value / 2).strength(0.03))
      .force('y', forceY(H / 2).strength(0.05))
      .force('charge', forceManyBody().strength(-420))
      .force('center', forceCenter(W.value / 2, H / 2))
    link.strength(0.5)
  }
  sim.force('collide', forceCollide((d) => d.r + (m === 'lanes' ? 6 : m === 'free' || m === 'year' ? 22 : 12)))
  sim.alpha(0.9).restart()
}

const allLinks = [
  ...lineageEdges.map((e) => ({ ...e, kind: 'lineage', key: 'l' + e.source + e.target })),
  ...relatedEdges.map((e) => ({ ...e, kind: 'related', key: 'r' + e.source + e.target })),
]
const linked = new Set(allLinks.flatMap((e) => [e.source, e.target]))
const standaloneCount = projects.filter((p) => !linked.has(p.id)).length

const nodes = shallowRef([])
const links = shallowRef([])
const tick = ref(0)
const zoomT = ref('')
let sim

function build() {
  const ps = projects.filter((p) => showStandalone.value || linked.has(p.id))
  const ns = ps.map((p) => ({ id: p.id, p, r: 5 + Math.sqrt((p.lfvEc || 20000) / 9000), x: W.value / 2 + (Math.random() - 0.5) * 200, y: H / 2 + (Math.random() - 0.5) * 200 }))
  const ids = new Set(ns.map((n) => n.id))
  const ls = allLinks.filter((e) => ids.has(e.source) && ids.has(e.target)).map((e) => ({ ...e }))
  sim?.stop()
  sim = forceSimulation(ns)
    .force('link', forceLink(ls).id((d) => d.id).distance((l) => (l.kind === 'lineage' ? 95 : 120)).strength(0.5))
    .force('charge', forceManyBody().strength(-420))
    .force('center', forceCenter(W.value / 2, H / 2))
    .force('x', forceX(W.value / 2).strength(0.03))
    .force('y', forceY(H / 2).strength(0.05))
    .force('collide', forceCollide((d) => d.r + 22))
    .on('tick', () => {
      for (const n of ns) {
        n.x = Math.max(n.r + (layoutMode.value === 'lanes' ? LANE_GUTTER : 30), Math.min(W.value - n.r - 30, n.x))
        n.y = Math.max(n.r + 8, Math.min(H - n.r - 20, n.y))
      }
      nodes.value = [...ns]; links.value = [...ls]; tick.value++
    })
  nodes.value = ns
  links.value = ls
  applyLayout()
  nextTick(attachDrag)
}

// shorten arrow end so it stops at the target circle's edge
const ex = (e) => { const dx = e.target.x - e.source.x, dy = e.target.y - e.source.y, d = Math.hypot(dx, dy) || 1; return e.target.x - (dx / d) * (e.target.r + 3) }
const ey = (e) => { const dx = e.target.x - e.source.x, dy = e.target.y - e.source.y, d = Math.hypot(dx, dy) || 1; return e.target.y - (dy / d) * (e.target.r + 3) }

// hover neighbourhood
const hover = ref(null)
const nbrs = computed(() => {
  const s = new Set()
  if (!hover.value) return s
  s.add(hover.value)
  for (const e of links.value) {
    if (e.source.id === hover.value) s.add(e.target.id)
    if (e.target.id === hover.value) s.add(e.source.id)
  }
  return s
})
const isNbrEdge = (e) => e.source.id === hover.value || e.target.id === hover.value
let dragging = false
function enter(ev, n) {
  if (dragging) return
  hover.value = n.id
  const p = n.p
  showTooltip(ev, p.acronym, [p.titleText, period(p), p.lfvEc ? `${L('EU funding to LFV')} ${money(p.lfvEc)}` : ''].filter(Boolean), markColor(p))
}
function leave() { hover.value = null; hideTooltip() }
function open(n) { if (dragging) return; hideTooltip(); router.push(`/project/${n.id}`) }

function attachDrag() {
  const svg = select(svgEl.value)
  svg.selectAll('g.node').data(nodes.value, function (d) { return d ? d.id : this.dataset.id }).call(
    drag()
      .on('start', (ev, d) => { if (!ev.active) sim.alphaTarget(0.2).restart(); d.fx = d.x; d.fy = d.y })
      .on('drag', (ev, d) => { dragging = true; d.fx = ev.x; d.fy = ev.y; hideTooltip() })
      .on('end', (ev, d) => { if (!ev.active) sim.alphaTarget(0); d.fx = null; d.fy = null; setTimeout(() => (dragging = false), 50) }),
  )
}

let ro
onMounted(() => {
  W.value = Math.max(700, Math.floor(wrap.value.clientWidth - 2))
  build()
  select(svgEl.value).call(zoom().scaleExtent([0.4, 3]).on('zoom', (ev) => { zoomT.value = ev.transform.toString() }))
  ro = new ResizeObserver(([e]) => { W.value = Math.max(700, Math.floor(e.contentRect.width)) })
  ro.observe(wrap.value)
})
watch(showStandalone, build)
watch(layoutMode, applyLayout)
onBeforeUnmount(() => { sim?.stop(); ro?.disconnect(); hideTooltip() })

// key figures shown top right
const headStats = [
  { num: projects.length, label: L('projects') },
  { num: lineageEdges.length, label: L('"builds on" links') },
  { num: relatedEdges.length, label: L('related links') },
  { num: standaloneCount, label: L('projects without links') },
]
</script>

<style scoped>
.seg { display: inline-flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); }
.seg button { border: none; background: none; padding: 6px 12px; cursor: pointer; color: var(--text-2); font-size: 0.85rem; }
.seg button.active { background: var(--accent-soft); color: var(--text); font-weight: 600; }
.guide line { stroke: var(--grid); }
.guide text { font-size: 11px; fill: var(--text-3); }
.anchors rect { fill: var(--surface-2); stroke: var(--border-strong); }
.anchors text { font-size: 11px; font-weight: 700; fill: var(--text); }
.guide .lane-sep { stroke: var(--border); }
.guide .gutter { fill: var(--surface-2); opacity: 0.5; }
.guide .tlabel { font-size: 11.5px; font-weight: 600; fill: var(--text-2); }
.arrange { display: inline-flex; align-items: center; gap: 8px; }
.toolbar { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; margin-bottom: 12px; }
.check { display: inline-flex; gap: 6px; align-items: center; color: var(--text-2); cursor: pointer; }
.net { overflow: hidden; }
svg { display: block; font-family: var(--font); cursor: grab; }
.edge { stroke: var(--text-3); stroke-width: 1.4; opacity: 0.7; }
.edge.related { stroke-dasharray: 4 3; opacity: 0.55; }
.edge.dim { opacity: 0.08; }
.edge.cross { opacity: 0.18; }
.node { cursor: pointer; }
.node circle { stroke: var(--surface); stroke-width: 2; }
.node:hover circle { stroke: var(--text); }
.nlabel { font-size: 10.5px; fill: var(--text); paint-order: stroke; stroke: var(--surface); stroke-width: 3px; pointer-events: none; }
.node.dim { opacity: 0.18; }
.node circle.off { opacity: 0.6; }
</style>
