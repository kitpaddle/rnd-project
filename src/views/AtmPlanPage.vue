<template>
  <div class="page">
    <PageHead :title="L('From research to the ATM Master Plan')" :stats="headStats"><span v-html="L(INTRO)" /></PageHead>

    <RegTimeline :anchors="{ cp1: '#cp1', sdos: '#sdos', cp2: '#next' }" />

    <h2 id="cp1" class="section-title">{{ L('Common Project 1 – the regulation in force') }}</h2>
    <p class="muted small"><span v-html="L(CP1_INTRO)" /></p>
    <div class="kinds tiny muted">
      <span v-for="(k, id) in cp1Kinds" :key="id" :title="L(k.note)"><span class="kglyph">{{ k.glyph }}</span> {{ L(k.en) }} – {{ L(k.note).toLowerCase() }}</span>
    </div>
    <section class="card sdo-list">
      <div v-for="f in cp1Functionalities" :key="f.id" class="sdo">
        <div class="sdo-head">
          <span class="sdo-num">{{ f.id }}</span>
          <h3>{{ t(f.name) }}</h3>
          <span class="sdo-count tiny muted">{{ nProj(cp1ProjectCount(f)) }}</span>
        </div>
        <div v-for="x in f.sub" :key="x.id" class="arow">
          <div class="atext small">
            <strong>{{ x.id }}</strong> {{ t(x.name) }}
            <div class="tiny muted cp1-meta">
              {{ L('Deadline {d}', { d: x.deadline.slice(0, 4) }) }}<span v-if="x.arlanda" class="badge arl" :title="t(x.scope)">{{ L('Stockholm-Arlanda in scope') }}</span>
            </div>
          </div>
          <div class="chips-wrap">
            <RouterLink v-for="c in cp1Contributors[x.id] ?? []" :key="c.p.id" :to="`/project/${c.p.id}`" class="pchip tiny" :class="'k-' + c.kind"
              @mouseenter="(e) => showTooltip(e, c.p.acronym, [L(cp1Kinds[c.kind].en), t(c.rationale)], themeColor(c.p.theme))"
              @mousemove="moveTooltip" @mouseleave="hideTooltip">
              <span class="kglyph">{{ cp1Kinds[c.kind].glyph }}</span><span class="dot" :style="{ background: themeColor(c.p.theme) }" />{{ c.p.acronym }}
            </RouterLink>
            <span v-if="!cp1Contributors[x.id]" class="tiny muted">–</span>
          </div>
        </div>
      </div>
    </section>

    <h2 id="next" class="section-title">{{ L('What comes next: the Master Plan 2025 and CP2') }}</h2>
    <p class="muted small"><span v-html="L(NEXT_INTRO)" /></p>

    <section class="card sankey-card">
      <div class="cols tiny muted"><span>{{ L('Theme') }}</span><span>{{ L('Strategic Deployment Objective') }}</span><span>{{ L('Common Project 2 (proposal)') }}</span></div>
      <div ref="wrap" class="sankey-wrap">
        <svg :width="W" :height="H" role="img" :aria-label="L('Flow from research themes to SDOs to CP2')">
          <g class="links">
            <path v-for="(l, i) in graph.links" :key="i" :d="linkPath(l)" :stroke="linkColor(l)" :stroke-width="Math.max(1.5, l.width)"
              class="link" :class="{ dim: selected && !linkSelected(l) }"
              @mouseenter="(e) => showTooltip(e, `${l.source.label} → ${l.target.label}`, [nProj(l.projects.size)])"
              @mousemove="moveTooltip" @mouseleave="hideTooltip" />
          </g>
          <g v-for="n in graph.nodes" :key="n.id" class="node" :class="{ active: selected === n.id }" @click="select(n.id)"
            @mouseenter="(e) => showTooltip(e, n.full || n.label, [nProj(n.projects.size)], n.color)"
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
          <span class="muted small">{{ nProj(selectedProjects.length) }}</span>
          <button class="clear tiny" @click="selected = null">{{ L('Clear') }}</button></div>
        <div class="chips-wrap">
          <RouterLink v-for="p in selectedProjects" :key="p.id" :to="`/project/${p.id}`" class="chip">
            <span class="dot" :style="{ background: themeColor(p.theme) }" />{{ p.acronym }}
          </RouterLink>
        </div>
      </div>
    </section>

    <h2 id="sdos" class="section-title">{{ L('The ten Strategic Deployment Objectives') }}</h2>
    <p class="muted small"><span v-html="L(LEGEND)" /> <RouterLink to="/guide">{{ L('See the guide') }}</RouterLink>.</p>
    <section class="card sdo-list">
      <div v-for="s in sdos" :key="s.id" class="sdo">
        <div class="sdo-head">
          <span class="sdo-num">SDO {{ s.number }}</span>
          <h3>{{ t(s.name) }}</h3>
          <span v-for="f in cp2For(s.id)" :key="f.id" class="badge" :title="t(f.name)">CP2 {{ f.id }}</span>
          <span class="sdo-count tiny muted">{{ nProj(sdoProjectCount(s)) }}</span>
        </div>
        <div v-for="a in s.actions.filter((a) => contributors[a.id])" :key="a.id" class="arow">
          <div class="atext small"><strong>{{ a.id }}</strong> {{ shorten(t(a.text)) }}</div>
          <div class="chips-wrap">
            <RouterLink v-for="c in contributors[a.id]" :key="c.p.id" :to="`/project/${c.p.id}`" class="pchip tiny" :class="c.basis"
              @mouseenter="(e) => showTooltip(e, c.p.acronym, [c.basis === 'official' ? L('Official link') : L('Assessed link'), c.p.titleText], themeColor(c.p.theme))"
              @mousemove="moveTooltip" @mouseleave="hideTooltip">
              <span class="dot" :style="{ background: themeColor(c.p.theme) }" />{{ c.p.acronym }}
            </RouterLink>
          </div>
        </div>
        <div v-if="s.actions.some((a) => !contributors[a.id])" class="anone tiny muted">
          {{ L('No LFV project yet:') }}
          <RouterLink v-for="a in s.actions.filter((a) => !contributors[a.id])" :key="a.id" :to="`/guide#da-${a.id.replace('.', '-')}`" class="aid" :title="t(a.text)">{{ a.id }}</RouterLink>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup>
import { L } from '../lib/i18n.js'
const nProj = (n) => (n === 1 ? L('1 project') : L('{n} projects', { n }))
const LEGEND = `Solid border = official link (LFV contributed to a SESAR solution listed for the deployment action). Dashed = assessed link (our judgement, reasoning on the project page). New to SDOs and Common Projects?`
const INTRO = `How LFV's research connects to European ATM deployment – first to <strong>Common Project 1</strong>, the regulation in force today, and then to what comes next: the Master Plan 2025's ten <strong>Strategic Deployment Objectives</strong> (SDOs, to be deployed by 2035) and the <strong>Common Project 2</strong> proposal (future regulation, 2028–2040).`
const NEXT_INTRO = `How LFV's research themes flow into the ten SDOs and on into the CP2 proposal. Flow width = number of projects; a project that addresses several SDOs is split equally between them. Click a node to list its projects.`
import PageHead from '../components/PageHead.vue'
import RegTimeline from '../components/RegTimeline.vue'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { sankey, sankeyLinkHorizontal } from 'd3-sankey'
import { projects, sdos, sdoById, themes, themeById, cp2Functionalities, cp1Functionalities, cp1Kinds, themeColor, t } from '../lib/data.js'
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

// CP1 sub-functionality → contributing projects (assessed links in project files)
const KIND_ORDER = { matured: 0, demonstrated: 1, beyond: 2 }
const cp1Contributors = {}
for (const p of projects) for (const c of p.cp1 ?? []) (cp1Contributors[c.sub] ??= []).push({ p, kind: c.kind, rationale: c.rationale })
for (const k in cp1Contributors) cp1Contributors[k].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.p.start - b.p.start)
const cp1ProjectCount = (f) => new Set(f.sub.flatMap((x) => (cp1Contributors[x.id] ?? []).map((c) => c.p.id))).size
const CP1_INTRO = `CP1 (Regulation (EU) 2021/116) makes six ATM functionalities mandatory, with 20 sub-functionalities and deadlines from 2022 to 2027. Stockholm-Arlanda is one of the named airports, and as an air navigation service provider LFV is in scope for almost all of it. The links show which LFV projects matured, demonstrated or went beyond each requirement – all assessed from the projects' public documents.`
const sdoProjectCount = (s) => new Set(s.actions.flatMap((a) => (contributors[a.id] ?? []).map((c) => c.p.id))).size
const cp2For = (sdoId) => cp2Functionalities.filter((f) => f.sdo === sdoId)
const shorten = (s) => (s.length > 150 ? s.slice(0, 147).replace(/\s+\S*$/, '') + '…' : s)

// --- Sankey graph: theme -> SDO -> CP2 functionality ---
const graph = computed(() => {
  const nodes = new Map()
  const add = (id, label, color, full) => { if (!nodes.has(id)) nodes.set(id, { id, label, color, full, projects: new Set() }); return nodes.get(id) }
  const linkMap = new Map()
  // each project carries weight 1 (from its single theme), split equally over its SDOs and its CP2 functionalities
  const link = (a, b, pid, w) => {
    const k = a + '|' + b
    if (!linkMap.has(k)) linkMap.set(k, { source: a, target: b, projects: new Set(), weight: 0 })
    const l = linkMap.get(k)
    l.projects.add(pid)
    l.weight += w
  }
  for (const p of projects) {
    if (!p.derived.sdos.length) continue
    const nS = p.derived.sdos.length
    add('f:' + p.theme, t(themeById[p.theme].name), themeColor(p.theme)).projects.add(p.id)
    for (const s of p.derived.sdos) {
      const sdo = sdoById[s]
      add('s:' + s, `SDO ${sdo.number}`, 'var(--text-3)', `SDO ${sdo.number} – ${t(sdo.name)}`).projects.add(p.id)
      link('f:' + p.theme, 's:' + s, p.id, 1 / nS)
      // CP2 functionalities (A–G) that implement this SDO and that the project links to
      const funcs = new Set(p.derived.cp2.map((c) => c.id[0]).filter((fid) => cp2For(s).some((fn) => fn.id === fid)))
      if (funcs.size) {
        for (const fid of funcs) {
          const fn = cp2Functionalities.find((x) => x.id === fid)
          add('c:' + fid, `${fid} ${t(fn.name)}`, 'var(--accent)', `CP2 ${fid} – ${t(fn.name)}`).projects.add(p.id)
          link('s:' + s, 'c:' + fid, p.id, 1 / (nS * funcs.size))
        }
      } else {
        add('c:none', L('Not (yet) in CP2'), 'var(--border-strong)').projects.add(p.id)
        link('s:' + s, 'c:none', p.id, 1 / nS)
      }
    }
  }
  const order = (id) => {
    if (id.startsWith('f:')) return themes.findIndex((th) => 'f:' + th.id === id)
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

// key figures shown top right
const headStats = (() => {
  const links = projects.flatMap((p) => p.derived.sdo_links)
  const sdoSet = new Set(projects.flatMap((p) => p.derived.sdos))
  const cp2Subs = cp2Functionalities.flatMap((f) => f.sub)
  const cp2Hit = new Set(projects.flatMap((p) => p.derived.cp2.map((c) => c.id)))
  return [
    { num: `${Object.keys(cp1Contributors).length}/${cp1Functionalities.flatMap((f) => f.sub).length}`, label: L('CP1 sub-functionalities with LFV research') },
    { num: `${sdoSet.size}/${sdos.length}`, label: L('SDOs addressed') },
    { num: projects.filter((p) => p.derived.sdos.length).length, label: L('projects linked to an SDO') },
    { num: `${new Set(links.map((l) => l.action)).size}/${sdos.flatMap((s) => s.actions).length}`, label: L('SDO actions addressed') },
    { num: `${cp2Hit.size}/${cp2Subs.length}`, label: L('CP2 sub-functionalities reached') },
  ]
})()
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
.section-title { margin: 8px 0 4px; scroll-margin-top: 72px; }
.sdo-list { padding: 4px 18px; margin-bottom: 26px; }
.sdo { padding: 14px 0; border-top: 1px solid var(--border); display: grid; gap: 6px; }
.sdo:first-child { border-top: none; }
.sdo-head { display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline; }
.sdo-head h3 { margin: 0; font-size: 1rem; }
.sdo-num { font-weight: 800; color: var(--accent); font-size: 0.85rem; letter-spacing: 0.03em; }
.sdo-count { margin-left: auto; }
.arow { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 14px; align-items: start; padding: 4px 0 4px 12px; }
.atext { color: var(--text-2); }
.anone { padding-left: 12px; }
.aid { margin-left: 6px; }
@media (max-width: 760px) { .arow { grid-template-columns: 1fr; gap: 4px; } }
.pchip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 999px; border: 1.5px solid var(--border-strong); color: var(--text); text-decoration: none; }
.kinds { display: flex; flex-wrap: wrap; gap: 4px 18px; margin: 2px 0 8px; }
.kglyph { font-size: 0.8em; color: var(--text-2); }
.cp1-meta { margin-top: 2px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.badge.arl { font-size: 0.72rem; }
.pchip.k-beyond { border-style: dashed; }
.pchip.assessed { border-style: dashed; color: var(--text-2); }
.pchip:hover { text-decoration: none; border-color: var(--accent); }
</style>
