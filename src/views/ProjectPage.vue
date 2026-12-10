<template>
  <div v-if="p" class="page">
    <nav class="crumbs small"><RouterLink to="/">{{ L('Projects') }}</RouterLink> <span class="muted">/</span> <span class="muted">{{ p.acronym }}</span></nav>

    <header class="phead">
      <div class="phead-tags">
        <span class="badge">{{ group.label }}</span>
        <span class="badge" :class="p.status">{{ statusLabel(p.status) }}</span>
        <span class="badge">{{ period(p) }}</span>
      </div>
      <h1>{{ p.acronym }}</h1>
      <p class="ptitle">{{ p.titleText }}</p>
      <div class="flags">
        <span v-for="f in p.flagships" :key="f" class="chip static">{{ t(flagshipById[f].name) }}</span>
      </div>
    </header>

    <div class="layout">
      <div class="main">
        <section class="block">
          <p class="summary">{{ t(p.summary?.short) }}</p>
        </section>

        <section class="block card pad">
          <h2>{{ L('About the project') }}</h2>
          <div class="prose" v-html="md(t(p.description?.long) || t(p.description?.short))" />
        </section>

        <section class="block card pad lfv">
          <h2>{{ L("LFV's role") }}</h2>
          <div class="prose" v-html="md(t(p.lfv_role))" />
        </section>

        <section v-if="t(p.summary?.long)" class="block card pad">
          <h2>{{ L('Results') }}</h2>
          <div class="prose" v-html="md(t(p.summary.long))" />
        </section>

        <section class="block card pad">
          <h2>{{ L('Conclusions') }}</h2>
          <p v-if="p.conclusions?.pending" class="muted">
            {{ t(p.conclusions.pending_reason) || L('The project is ongoing – conclusions will be added when results are published.') }}
          </p>
          <template v-else-if="p.conclusions">
            <p class="overall">{{ t(p.conclusions.overall) }}</p>
            <div class="concl-grid">
              <div>
                <h3 class="ok"><span class="ico">✓</span> {{ L('What worked') }}</h3>
                <ul class="concl">
                  <li v-for="(w, i) in p.conclusions.worked" :key="i"><strong>{{ t(w.point) }}</strong><span class="why">{{ t(w.why) }}</span></li>
                </ul>
              </div>
              <div>
                <h3 class="nok"><span class="ico">!</span> {{ L('What did not work') }}</h3>
                <ul class="concl">
                  <li v-for="(w, i) in p.conclusions.did_not_work" :key="i"><strong>{{ t(w.point) }}</strong><span class="why">{{ t(w.why) }}</span></li>
                </ul>
              </div>
            </div>
            <div v-if="p.conclusions.recommendations?.length" class="recs">
              <h3>{{ L('Recommendations') }}</h3>
              <ul><li v-for="(r, i) in p.conclusions.recommendations" :key="i">{{ t(r) }}</li></ul>
            </div>
          </template>
        </section>

        <section class="block card pad">
          <h2>{{ L('Links to the European ATM Master Plan') }}</h2>
          <div v-if="!p.derived.sdo_links.length" class="muted small">{{ L('No direct link to a Strategic Deployment Objective.') }}</div>
          <div v-for="l in p.derived.sdo_links" :key="l.action" class="sdo-link">
            <div class="sdo-head">
              <RouterLink :to="defLink('da', l.action)" class="def" :title="L('Definition in SESAR Explained')">SDO {{ l.action }}</RouterLink>
              <RouterLink :to="`/sesar-explained#sdo-${sdoActionById[l.action].sdo.number}`" class="muted small sdo-name">{{ t(sdoActionById[l.action].sdo.name) }}</RouterLink>
            </div>
            <div class="small">{{ t(sdoActionById[l.action].text) }}</div>
            <div v-if="l.via?.length" class="tiny muted">{{ L('Via SESAR solution') }} {{ l.via.join(', ') }}</div>
            <div v-for="(a, i) in l.assessed ?? []" :key="i" class="tiny rationale">
              <span v-if="a.solution">{{ a.solution }}: </span>{{ t(a.rationale) }}
            </div>
          </div>
          <div class="kv-grid">
            <div v-if="p.derived.cp2.length">
              <div class="kv-label tiny muted">{{ L('Common Project 2 (proposal)') }}</div>
              <div v-for="c in p.derived.cp2" :key="c.id" class="small">
                <RouterLink :to="defLink('cp2', c.id)" class="def" :title="L('Definition in SESAR Explained')">{{ c.id }}</RouterLink> {{ t(cp2SubById[c.id].name) }}
              </div>
            </div>
            <div v-if="p.cp1?.length">
              <div class="kv-label tiny muted">{{ L('Common Project 1 (in force)') }}</div>
              <div v-for="c in p.cp1" :key="c.sub" class="small cp1-item">
                <RouterLink :to="defLink('cp1', c.sub)" class="def" :title="L('Definition in SESAR Explained')">{{ c.sub }}</RouterLink> {{ t(cp1SubById[c.sub].name) }}
                <span class="tiny muted">(<RouterLink :to="`/sesar-explained#cp1-${cp1SubById[c.sub].af.id}`" class="muted">{{ cp1SubById[c.sub].af.id }}</RouterLink> · {{ L(cp1Kinds[c.kind].en).toLowerCase() }})</span>
                <div class="tiny muted">{{ t(c.rationale) }}</div>
              </div>
            </div>
            <div v-if="p.development_priorities?.length">
              <div class="kv-label tiny muted">{{ L('Phase D development priorities') }}</div>
              <div v-for="d in p.development_priorities" :key="d" class="small"><strong>{{ d }}</strong> {{ t(devPriorityById[d]?.text) }}</div>
            </div>
            <div v-if="p.sesar_solutions?.length">
              <div class="kv-label tiny muted">{{ L('SESAR solutions LFV contributed to') }}</div>
              <div v-for="s in p.sesar_solutions" :key="s.id" class="small"><strong>{{ s.id }}</strong>&nbsp;<span v-if="s.maturity" class="muted">{{ s.maturity.start }} → {{ s.maturity.end }}</span></div>
            </div>
          </div>
        </section>

        <section v-if="lineageIn.length || lineageOut.length || related.length" class="block card pad">
          <h2>{{ L('How it connects to other projects') }}</h2>
          <div class="lineage">
            <div v-if="lineageIn.length">
              <div class="kv-label tiny muted">{{ L('Builds on') }}</div>
              <div v-for="b in lineageIn" :key="b.key" class="lin-item">
                <RouterLink v-if="b.project" :to="`/project/${b.project}`" class="lin-name">{{ projectById[b.project].acronym }}</RouterLink>
                <span v-else class="lin-name ext">{{ b.external }} <span class="tiny muted">({{ L('external – LFV not a partner') }})</span></span>
                <span class="small muted">{{ b.how }}</span>
              </div>
            </div>
            <div v-if="lineageOut.length">
              <div class="kv-label tiny muted">{{ L('Led to') }}</div>
              <div v-for="b in lineageOut" :key="b.project" class="lin-item">
                <RouterLink :to="`/project/${b.project}`" class="lin-name">{{ projectById[b.project].acronym }}</RouterLink>
                <span class="small muted">{{ t(b.how) }}</span>
              </div>
            </div>
            <div v-if="related.length">
              <div class="kv-label tiny muted">{{ L('Related') }}</div>
              <div v-for="r in related" :key="r.project" class="lin-item">
                <RouterLink :to="`/project/${r.project}`" class="lin-name">{{ projectById[r.project].acronym }}</RouterLink>
                <span class="small muted">{{ t(r.note) }}</span>
              </div>
            </div>
          </div>
        </section>

        <section v-if="p.partners.length" class="block card pad">
          <h2>{{ L('Partners') }} <span class="muted small">({{ p.partners.length }})</span></h2>
          <div class="partners">
            <span v-for="o in partnersSorted" :key="o.cordis_id || o.name" class="partner small" :title="o.name">
              {{ orgName(o) }} <span class="tiny muted">{{ o.country }}</span>
              <span v-if="o.role === 'coordinator'" class="badge">{{ L('Coordinator') }}</span>
            </span>
          </div>
        </section>

        <section class="block card pad">
          <h2>{{ L('Documents') }}</h2>
          <div v-if="p.documents?.length" class="docs">
            <a v-for="d in p.documents" :key="d.url" :href="d.url" target="_blank" rel="noopener" class="doc">
              <span class="doc-ico">↗</span><span>{{ d.title }}</span>
            </a>
          </div>
          <details v-if="p.deliverables.length" class="all-docs">
            <summary class="small">{{ L('All {n} public deliverables on CORDIS', { n: p.deliverables.length }) }}</summary>
            <a v-for="d in p.deliverables" :key="d.url" :href="d.url" target="_blank" rel="noopener" class="doc small">
              <span class="doc-ico">↗</span><span>{{ d.title }}</span>
            </a>
          </details>
          <p v-if="!p.documents?.length && !p.deliverables.length" class="muted small">{{ L('No public documents yet.') }}</p>
        </section>
      </div>

      <aside class="side">
        <div class="card pad facts">
          <div class="fact"><div class="fact-label">{{ L('Period') }}</div><div>{{ period(p) }}</div></div>
          <div class="fact"><div class="fact-label">{{ L('Programme') }}</div><div>{{ L(p.programme) }}</div></div>
          <div v-if="p.trv" class="fact"><div class="fact-label">{{ p.group === 'trv' ? L('Trafikverket funding') : L('National co-funding') }}</div>
            <div>{{ L('Trafikverket, aviation research portfolio') }}<template v-if="p.trv.grant_id"> ({{ p.trv.grant_id }})</template></div>
            <div v-if="p.trv.total_budget" class="small">{{ L('Budget') }} {{ p.trv.total_budget.amount.toLocaleString('en-GB') }} {{ p.trv.total_budget.currency }}</div>
            <div v-if="t(p.trv.note)" class="tiny muted">{{ t(p.trv.note) }}</div></div>
          <div v-if="themeById[p.theme]" class="fact"><div class="fact-label">{{ L('Theme') }}</div><div><span class="dot" :style="{ background: themeColor(p.theme) }" /> {{ t(themeById[p.theme].name) }}</div></div>
          <div v-if="p.coordinator" class="fact"><div class="fact-label">{{ L('Coordinator') }}</div><div>{{ p.coordinator }}</div></div>
          <div v-if="p.lfvEc" class="fact"><div class="fact-label">{{ L('EU funding to LFV') }}</div><div class="big">{{ money(p.lfvEc, { compact: false }) }}</div></div>
          <div v-if="p.ecMax" class="fact"><div class="fact-label">{{ L('EU funding, whole project') }}</div><div>{{ money(p.ecMax, { compact: false }) }}</div></div>
          <div v-if="p.lfvShare" class="fact"><div class="fact-label">{{ L('LFV share of EU funding') }}</div><div class="big">{{ pct(p.lfvShare) }}</div>
            <div class="sbar"><span :style="{ width: p.lfvShare * 100 + '%' }" /></div>
            <div class="tiny muted">{{ L('Rank {r} of {n} projects by LFV share', { r: shareRank, n: withShare }) }}</div></div>
          <div v-else-if="!p.lfvEc && p.group !== 'trv'" class="fact"><div class="fact-label">{{ L('EU funding to LFV') }}</div><div class="small muted">{{ L('Not reported in CORDIS for this project.') }}</div></div>
          <div v-if="p.totalCost" class="fact"><div class="fact-label">{{ L('Total cost') }}</div><div>{{ money(p.totalCost, { compact: false }) }}</div></div>
          <div class="fact">
            <div class="fact-label">{{ L('Technology readiness') }}</div>
            <div v-if="p.trl.na" class="small">{{ L('Not applicable') }}</div>
            <div v-else class="trl">
              <span v-for="n in 9" :key="n" class="trl-cell" :class="{ on: n >= p.trl.start && n <= p.trl.end }">{{ n }}</span>
            </div>
            <div v-if="t(p.trl.note)" class="tiny muted">{{ t(p.trl.note) }}</div>
          </div>
          <div class="fact links">
            <a v-if="p.cordisUrl" :href="p.cordisUrl" target="_blank" rel="noopener">{{ L('Project on CORDIS ↗') }}</a>
            <a v-if="p.trvUrl" :href="p.trvUrl" target="_blank" rel="noopener">{{ L('Project at Trafikverket ↗') }}</a>
          </div>
        </div>
        <div class="card pad sources tiny muted">
          <div class="fact-label">{{ L('Sources') }}</div>
          <div v-for="s in p.sources" :key="s">{{ s }}</div>
          <div class="checked">{{ L('Last checked') }} {{ p.last_verified }}</div>
        </div>
      </aside>
    </div>
  </div>
  <div v-else class="page"><p>{{ L('Project not found.') }} <RouterLink to="/">{{ L('Back to all projects') }}</RouterLink></p></div>
</template>

<script setup>
import { L } from '../lib/i18n.js'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  t, projects, projectById, flagshipById, themeColor, sdoActionById, cp1ById, cp2SubById, devPriorityById,
  programmeGroupById, orgName, themeById, cp1SubById, cp1Kinds,
} from '../lib/data.js'
import { md, money, period, statusLabel, pct } from '../lib/format.js'
// Anchor on SESAR Explained for an SDO action ('da'), CP1 sub-functionality or CP2 sub-functionality: 3.1 → #da-3-1
const defLink = (kind, id) => `/sesar-explained#${kind}-${String(id).replaceAll('.', '-')}`

const route = useRoute()
const p = computed(() => projectById[route.params.id])
const group = computed(() => programmeGroupById[p.value.group])
const lineageIn = computed(() => (p.value.builds_on ?? []).map((b, i) => ({ ...b, key: i, how: t(b.how) })))
const lineageOut = computed(() => p.value.derived.led_to ?? [])
const ranked = projects.filter((x) => x.lfvShare).sort((a, b) => b.lfvShare - a.lfvShare)
const withShare = ranked.length
const shareRank = computed(() => ranked.findIndex((x) => x.id === p.value.id) + 1)
const related = computed(() => (p.value.related ?? []).filter((r) => projectById[r.project]))
const partnersSorted = computed(() =>
  [...p.value.partners].sort((a, b) => (a.role === 'coordinator' ? -1 : b.role === 'coordinator' ? 1 : orgName(a).localeCompare(orgName(b)))))
</script>

<style scoped>
.crumbs { margin-bottom: 14px; }
.phead { margin-bottom: 18px; }
.phead-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
.ptitle { font-size: 1.1rem; color: var(--text-2); margin: 6px 0 10px; max-width: 820px; }
.flags { display: flex; gap: 6px; flex-wrap: wrap; }
.chip.static { cursor: default; }
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 20px; align-items: start; }
.main { display: grid; gap: 16px; min-width: 0; }
.pad { padding: 18px 20px; }
.block h2 { margin-bottom: 10px; }
.summary { font-size: 1.1rem; line-height: 1.55; margin: 0; }
.lfv { border-left: 4px solid var(--accent); }
.overall { font-weight: 500; margin: 0 0 14px; }
.concl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.concl { list-style: none; padding: 0; margin: 8px 0 0; display: grid; gap: 10px; }
.concl li { display: grid; gap: 2px; font-size: 0.92rem; }
.why { color: var(--text-2); font-size: 0.86rem; }
h3.ok, h3.nok { display: flex; align-items: center; gap: 8px; }
.ico { width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; font-size: 0.75rem; font-weight: 800; background: var(--surface-2); color: var(--text-2); }
.recs { margin-top: 16px; border-top: 1px solid var(--border); padding-top: 12px; }
.recs ul { margin: 6px 0 0; padding-left: 1.2em; font-size: 0.92rem; }
.sdo-link { border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px; margin-top: 10px; display: grid; gap: 4px; }
.sdo-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.def { font-weight: 700; }
.sdo-name { color: var(--text-2); }
.sdo-name:hover { color: var(--accent); }
.rationale { color: var(--text-2); font-style: italic; }
.cp1-item { margin-bottom: 6px; }
.kv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-top: 16px; }
.kv-label { text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; font-weight: 600; }
.lineage { display: grid; gap: 14px; }
.lin-item { display: grid; grid-template-columns: 150px 1fr; gap: 10px; padding: 6px 0; border-top: 1px solid var(--border); }
.lin-name { font-weight: 600; }
.lin-name.ext { color: var(--text-2); font-weight: 500; }
.partners { display: flex; flex-wrap: wrap; gap: 6px; }
.partner { border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 3px 8px; display: inline-flex; gap: 6px; align-items: center; }
.docs { display: grid; gap: 6px; }
.doc { display: flex; gap: 8px; align-items: baseline; color: var(--text); padding: 4px 0; }
.doc-ico { color: var(--accent); font-weight: 700; }
.all-docs { margin-top: 10px; }
.all-docs summary { cursor: pointer; color: var(--accent); margin-bottom: 6px; }
.side { display: grid; gap: 14px; position: sticky; top: 72px; }
.facts { display: grid; gap: 14px; }
.fact-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-3); font-weight: 600; margin-bottom: 2px; }
.big { font-size: 1.3rem; font-weight: 700; }
.sbar { height: 6px; background: var(--surface-2); border-radius: 3px; overflow: hidden; margin: 4px 0; }
.sbar span { display: block; height: 100%; background: var(--accent); }
.trl { display: grid; grid-template-columns: repeat(9, 1fr); gap: 3px; margin: 4px 0; }
.trl-cell { text-align: center; font-size: 0.72rem; padding: 3px 0; border-radius: 4px; background: var(--surface-2); color: var(--text-3); }
.trl-cell.on { background: var(--accent); color: #fff; font-weight: 700; }
.sources { display: grid; gap: 4px; word-break: break-word; }
.checked { margin-top: 6px; }
@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .side { position: static; }
  .concl-grid { grid-template-columns: 1fr; }
  .lin-item { grid-template-columns: 1fr; gap: 2px; }
}
</style>
