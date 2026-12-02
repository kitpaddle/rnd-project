<template>
  <div class="page">
    <header class="page-head">
      <h1>From research to the ATM Master Plan</h1>
      <p>How LFV's research topics flow into the Master Plan 2025's ten <strong>Strategic Deployment Objectives</strong> (SDOs, to be
        deployed by 2035) and on into the <strong>Common Project 2</strong> proposal (future regulation, 2028–2040). Flow width = number of
        projects; a project that touches several topics or SDOs is split equally between them, so no topic is treated as its "main" one. Click a node to list its projects.</p>
    </header>

    <section class="card sankey-card">
      <div class="cols tiny muted"><span>Research topic</span><span>Strategic Deployment Objective</span><span>Common Project 2 (proposal)</span></div>
      <div ref="wrap" class="sankey-wrap">
        <svg :width="W" :height="H" role="img" aria-label="Flow from research topics to SDOs to CP2">
          <g class="links">
            <path v-for="(l, i) in graph.links" :key="i" :d="linkPath(l)" :stroke="linkColor(l)" :stroke-width="Math.max(1.5, l.width)"
              class="link" :class="{ dim: selected && !linkSelected(l) }"
              @mouseenter="(e) => showTooltip(e, `${l.source.label} → ${l.target.label}`, [`${l.projects.size} project${l.projects.size > 1 ? 's' : ''}`])"
              @mousemove="moveTooltip" @mouseleave="hideTooltip" />
          </g>
          <g v-for="n in graph.nodes" :key="n.id" class="node" :class="{ active: selected === n.id }" @click="select(n.id)"
            @mouseenter="(e) => showTooltip(e, n.full || n.label, [`${n.projects.size} project${n.projects.size > 1 ? 's' : ''}`], n.color)"
            @mousemove="moveTooltip" @mouseleave="hideTooltip">
            <rect :x="n.x0" :y="n.y0" :width="n.x1 - n.x0" :height="Math.max(2, n.y1 - n.y0)" rx="2" :fill="n.color" />
            <text :x="n.x0 < W / 2 ? n.x1 + 8 : n.x0 - 8" :y="(n.y0 + n.y1) / 2 + 4" :text-anchor="n.x0 < W / 2 ? 'start' : 'end'" class="nlabel">
              {{ n.label }} <tspan class="ncount">{{ n.projects.size }}</tspan>
            </text>
          </g>
        </svg>
      </div>
      <div v-if="selected" class="selected-list">
        <div class="sel-head"><strong>{{ nodeById[selected].full || nodeById[selected].label }}</strong>
          <span class="muted small">{{ selectedProjects.length }} projects</span>
          <button class="clear tiny" @click="selected = null">Clear</button></div>
        <div class="chips-wrap">
          <RouterLink v-for="p in selectedProjects" :key="p.id" :to="`/project/${p.id}`" class="chip">
            <span class="dot" :style="{ background: programmeColor(p.group) }" />{{ p.acronym }}
          </RouterLink>
        </div>
      </div>
    </section>

    <h2 class="section-title">The ten Strategic Deployment Objectives</h2>
    <p class="muted small">Solid border = official link (LFV contributed to a SESAR solution listed for the deployment action).
      Dashed = assessed link (our judgement, reasoning on the project page).</p>
    <section class="sdo-grid">
      <div v-for="s in sdos" :key="s.id" class="sdo card">
        <div class="sdo-top">
          <span class="sdo-num">SDO {{ s.number }}</span>
          <span v-for="f in cp2For(s.id)" :key="f.id" class="badge" :title="t(f.name)">CP2 {{ f.id }}</span>
        </div>
        <h3>{{ t(s.name) }}</h3>
        <div v-for="a in s.actions" :key="a.id" class="action">
          <div class="action-text small"><strong>{{ a.id }}</strong> {{ shorten(t(a.text)) }}</div>
          <div class="chips-wrap">
            <RouterLink v-for="c in contributors[a.id] ?? []" :key="c.p.id" :to="`/project/${c.p.id}`" class="pchip tiny" :class="c.basis"
              @mouseenter="(e) => showTooltip(e, c.p.acronym, [c.basis === 'official' ? 'Official link' : 'Assessed link', c.p.titleText], programmeColor(c.p.group))"
              @mousemove="moveTooltip" @mouseleave="hideTooltip">
              <span class="dot" :style="{ background: programmeColor(c.p.group) }" />{{ c.p.acronym }}
            </RouterLink>
            <span v-if="!(contributors[a.id] ?? []).length" class="tiny muted">No LFV project</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { sankey, sankeyLinkHorizontal } from 'd3-sankey'
import { projects, sdos, sdoById, flagships, flagshipById, flagshipColor, cp2Functionalities, programmeColor, t } from '../lib/data.js'
import { showTooltip, moveTooltip, hideTooltip } from '../lib/tooltip.js'

const wrap = ref(null)
const W = ref(1100)
const H = 560
const selected = ref(null)
const select = (id) => (selected.value = selected.value === id ? null : id)

// SDO action → contributing projects
const contributors = {}
for (const p of projects) for (const l of p.derived.sdo_links) (contributors[l.action] ??= []).push({ p, basis: l.basis })
for (const k in contributors) contributors[k].sort((a, b) => (a.basis === b.basis ? a.p.start - b.p.start : a.basis === 'official' ? -1 : 1))

const cp2For = (sdoId) => cp2Functionalities.filter((f) => f.sdo === sdoId)
const shorten = (s) => (s.length > 150 ? s.slice(0, 147).replace(/\s+\S*$/, '') + '…' : s)

// --- Sankey graph: topic -> SDO -> CP2 functionality ---
const graph = computed(() => {
  const nodes = new Map()
  const add = (id, label, color, full) => { if (!nodes.has(id)) nodes.set(id, { id, label, color, full, projects: new Set() }); return nodes.get(id) }
  const linkMap = new Map()
  // each project carries weight 1, split equally over its topics, its SDOs and its CP2 functionalities
  const link = (a, b, pid, w) => {
    const k = a + '|' + b
    if (!linkMap.has(k)) linkMap.set(k, { source: a, target: b, projects: new Set(), weight: 0 })
    const l = linkMap.get(k)
    l.projects.add(pid)
    l.weight += w
  }
  for (const p of projects) {
    if (!p.derived.sdos.length) continue
    const nF = p.flagships.length, nS = p.derived.sdos.length
    for (const fid of p.flagships) add('f:' + fid, t(flagshipById[fid].name), flagshipColor(fid)).projects.add(p.id)
    for (const s of p.derived.sdos) {
      const sdo = sdoById[s]
      add('s:' + s, `SDO ${sdo.number}`, 'var(--text-3)', `SDO ${sdo.number} – ${t(sdo.name)}`).projects.add(p.id)
      for (const fid of p.flagships) link('f:' + fid, 's:' + s, p.id, 1 / (nF * nS))
      // CP2 functionalities (A–G) that implement this SDO and that the project links to
      const funcs = new Set(p.derived.cp2.map((c) => c.id[0]).filter((fid) => cp2For(s).some((fn) => fn.id === fid)))
      if (funcs.size) {
        for (const fid of funcs) {
          const fn = cp2Functionalities.find((x) => x.id === fid)
          add('c:' + fid, `${fid} ${t(fn.name)}`, 'var(--accent)', `CP2 ${fid} – ${t(fn.name)}`).projects.add(p.id)
          link('s:' + s, 'c:' + fid, p.id, 1 / (nS * funcs.size))
        }
      } else {
        add('c:none', 'Not (yet) in CP2', 'var(--border-strong)').projects.add(p.id)
        link('s:' + s, 'c:none', p.id, 1 / nS)
      }
    }
  }
  const order = (id) => {
    if (id.startsWith('f:')) return flagships.findIndex((f) => 'f:' + f.id === id)
    if (id.startsWith('s:')) return +id.slice(5)
    return id === 'c:none' ? 99 : id.charCodeAt(2)
  }
  const nodeArr = [...nodes.values()].sort((a, b) => order(a.id) - order(b.id))
  const links = [...linkMap.values()].map((l) => ({ ...l, value: l.weight }))
  const gen = sankey().nodeId((d) => d.id).nodeWidth(12).nodePadding(10).nodeSort((a, b) => order(a.id) - order(b.id))
    .extent([[8, 8], [W.value - 8, H - 8]])
  const g = gen({ nodes: nodeArr.map((n) => ({ ...n })), links: links.map((l) => ({ ...l })) })
  return g
})
const nodeById = computed(() => Object.fromEntries(graph.value.nodes.map((n) => [n.id, n])))
const linkPath = sankeyLinkHorizontal()
const linkColor = (l) => (l.source.id.startsWith('f:') ? l.source.color : 'var(--text-3)')
const linkSelected = (l) => {
  const n = nodeById.value[selected.value]
  return n && [...l.projects].some((pid) => n.projects.has(pid))
}
const selectedProjects = computed(() => {
  const n = nodeById.value[selected.value]
  return n ? projects.filter((p) => n.projects.has(p.id)).sort((a, b) => a.start - b.start) : []
})

let ro
onMounted(() => {
  ro = new ResizeObserver(([e]) => { W.value = Math.max(760, Math.floor(e.contentRect.width)) })
  ro.observe(wrap.value)
})
onBeforeUnmount(() => { ro?.disconnect(); hideTooltip() })
</script>

<style scoped>
.sankey-card { padding: 14px 16px; margin-bottom: 28px; }
.cols { display: flex; justify-content: space-between; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; margin-bottom: 6px; }
.sankey-wrap { overflow-x: auto; }
svg { display: block; font-family: var(--font); }
.link { fill: none; stroke-opacity: 0.35; transition: stroke-opacity 0.15s; }
.link:hover { stroke-opacity: 0.6; }
.link.dim { stroke-opacity: 0.07; }
.node { cursor: pointer; }
.nlabel { font-size: 12px; fill: var(--text); paint-order: stroke; stroke: var(--surface); stroke-width: 4px; stroke-linejoin: round; pointer-events: none; }
.ncount { fill: var(--text-2); font-size: 11px; }
.node.active .nlabel { font-weight: 700; }
.selected-list { border-top: 1px solid var(--border); margin-top: 10px; padding-top: 10px; }
.sel-head { display: flex; gap: 10px; align-items: baseline; margin-bottom: 8px; }
.clear { margin-left: auto; background: none; border: none; color: var(--accent); cursor: pointer; }
.chips-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
.chips-wrap .chip { text-decoration: none; }
.section-title { margin: 8px 0 4px; }
.sdo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 14px; margin-top: 12px; }
.sdo { padding: 14px 16px; display: grid; gap: 10px; align-content: start; }
.sdo-top { display: flex; gap: 6px; align-items: center; }
.sdo-num { font-weight: 800; color: var(--accent); font-size: 0.85rem; letter-spacing: 0.03em; }
.action { border-top: 1px solid var(--border); padding-top: 8px; display: grid; gap: 6px; }
.action-text { color: var(--text-2); }
.pchip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 999px; border: 1.5px solid var(--border-strong); color: var(--text); text-decoration: none; }
.pchip.assessed { border-style: dashed; color: var(--text-2); }
.pchip:hover { text-decoration: none; border-color: var(--accent); }
</style>
