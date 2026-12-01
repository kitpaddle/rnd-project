<template>
  <div class="page">
    <header class="page-head">
      <h1>Project network</h1>
      <p>Each circle is a project, sized by EU funding to LFV and coloured by main topic. Arrows show that one project built on another;
        dashed lines show thematically related projects. Drag to rearrange, scroll to zoom, click to open a project.</p>
    </header>

    <div class="toolbar">
      <label class="check small"><input v-model="showStandalone" type="checkbox" /> Show projects without links ({{ standaloneCount }})</label>
      <div class="legend">
        <span v-for="f in usedFlagships" :key="f.id"><span class="dot" :style="{ background: flagshipColor(f.id) }" />{{ t(f.name) }}</span>
        <span><svg width="26" height="10"><path d="M1 5 H24" stroke="var(--text-3)" stroke-width="1.5" /></svg>builds on</span>
        <span><svg width="26" height="10"><path d="M1 5 H24" stroke="var(--text-3)" stroke-width="1.5" stroke-dasharray="4 3" /></svg>related</span>
      </div>
    </div>

    <div ref="wrap" class="net card">
      <svg ref="svgEl" :width="W" :height="H" role="img" aria-label="Network of LFV research projects">
        <defs>
          <marker id="net-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="var(--text-3)" />
          </marker>
        </defs>
        <g :transform="zoomT">
          <line v-for="e in links" :key="e.key" :x1="e.source.x" :y1="e.source.y" :x2="ex(e)" :y2="ey(e)"
            class="edge" :class="[e.kind, { dim: hover && !isNbrEdge(e) }]" :marker-end="e.kind === 'lineage' ? 'url(#net-arrow)' : null" />
          <g v-for="n in nodes" :key="n.id" class="node" :class="{ dim: hover && !nbrs.has(n.id) }" :transform="`translate(${n.x},${n.y})`"
            @mouseenter="(ev) => enter(ev, n)" @mousemove="moveTooltip" @mouseleave="leave" @click="open(n)" :data-id="n.id">
            <circle :r="n.r" :fill="flagshipColor(n.p.primaryFlagship)" />
            <text :y="n.r + 12" text-anchor="middle" class="nlabel">{{ n.p.acronym }}</text>
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide, forceX, forceY, select, zoom, drag } from 'd3'
import { projects, lineageEdges, relatedEdges, flagships, flagshipColor, t } from '../lib/data.js'
import { period, money } from '../lib/format.js'
import { showTooltip, moveTooltip, hideTooltip } from '../lib/tooltip.js'

const router = useRouter()
const wrap = ref(null)
const svgEl = ref(null)
const W = ref(1100)
const H = 680
const showStandalone = ref(false)
const usedFlagships = flagships.filter((f) => projects.some((p) => p.primaryFlagship === f.id))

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
        n.x = Math.max(n.r + 30, Math.min(W.value - n.r - 30, n.x))
        n.y = Math.max(n.r + 8, Math.min(H - n.r - 20, n.y))
      }
      nodes.value = [...ns]; links.value = [...ls]; tick.value++
    })
  nodes.value = ns
  links.value = ls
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
  showTooltip(ev, p.acronym, [p.titleText, period(p), p.lfvEc ? `EU funding to LFV ${money(p.lfvEc)}` : ''].filter(Boolean), flagshipColor(p.primaryFlagship))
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
onBeforeUnmount(() => { sim?.stop(); ro?.disconnect(); hideTooltip() })
</script>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; margin-bottom: 12px; }
.check { display: inline-flex; gap: 6px; align-items: center; color: var(--text-2); cursor: pointer; }
.net { overflow: hidden; }
svg { display: block; font-family: var(--font); cursor: grab; }
.edge { stroke: var(--text-3); stroke-width: 1.4; opacity: 0.7; }
.edge.related { stroke-dasharray: 4 3; opacity: 0.55; }
.edge.dim { opacity: 0.08; }
.node { cursor: pointer; }
.node circle { stroke: var(--surface); stroke-width: 2; }
.node:hover circle { stroke: var(--text); }
.nlabel { font-size: 10.5px; fill: var(--text); paint-order: stroke; stroke: var(--surface); stroke-width: 3px; pointer-events: none; }
.node.dim { opacity: 0.18; }
</style>
