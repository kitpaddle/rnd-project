<template>
  <div class="page guide">
    <template v-if="locale === 'sv'">
    <header class="page-head">
      <h1>SESAR och ATM-masterplanen i korthet</h1>
      <p>Vad begreppen på den här webbplatsen betyder, och hur europeisk ATM-forskning blir till krav på flygtrafiktjänstleverantörer som LFV.</p>
    </header>

    <section class="card pad flow" aria-label="Från forskning till reglering">
      <div class="step"><div class="step-k">Forskning</div><strong>SESAR-projekt</strong><span class="small muted">utvecklar och validerar nya koncept och ny teknik</span></div>
      <div class="arrow" aria-hidden="true">→</div>
      <div class="step"><div class="step-k">Resultat</div><strong>SESAR-lösningar</strong><span class="small muted">validerade förändringar, redo (eller nästan redo) att införas</span></div>
      <div class="arrow" aria-hidden="true">→</div>
      <div class="step"><div class="step-k">Plan</div><strong>ATM-masterplanen</strong><span class="small muted">vad Europa ska införa och när – grupperat i SDO:er</span></div>
      <div class="arrow" aria-hidden="true">→</div>
      <div class="step"><div class="step-k">Lag</div><strong>Common Projects</strong><span class="small muted">EU-förordningar som gör utvalda delar obligatoriska: CP1 nu, CP2 härnäst</span></div>
    </section>

    </template>
    <template v-else>
    <header class="page-head">
      <h1>SESAR and the ATM Master Plan in brief</h1>
      <p>What the terms on this site mean, and how European ATM research turns into requirements for air navigation service providers like LFV.</p>
    </header>

    <section class="card pad flow" aria-label="From research to regulation">
      <div class="step"><div class="step-k">Research</div><strong>SESAR projects</strong><span class="small muted">develop and validate new concepts and technology</span></div>
      <div class="arrow" aria-hidden="true">→</div>
      <div class="step"><div class="step-k">Result</div><strong>SESAR solutions</strong><span class="small muted">validated changes, ready (or nearly ready) to deploy</span></div>
      <div class="arrow" aria-hidden="true">→</div>
      <div class="step"><div class="step-k">Plan</div><strong>ATM Master Plan</strong><span class="small muted">what Europe should deploy, and when – grouped into SDOs</span></div>
      <div class="arrow" aria-hidden="true">→</div>
      <div class="step"><div class="step-k">Law</div><strong>Common Projects</strong><span class="small muted">EU regulations making selected parts mandatory: CP1 now, CP2 next</span></div>
    </section>

    </template>

    <section class="card concepts">
      <article v-for="c in CONCEPTS" :key="c.key" class="concept">
        <div class="c-title">
          <div class="c-kind">{{ t(c.kind) }}</div>
          <h2>{{ t(c.title) }}</h2>
          <div class="c-when">
            <div v-for="(w, i) in c.when.lines" :key="i"><span v-if="c.when.k && i === 0" class="c-when-k">{{ t(c.when.k) }}</span> {{ t(w) }}</div>
          </div>
          <span class="status" :class="c.status">{{ t(STATUS[c.status]) }}</span>
        </div>
        <div class="c-body">
          <p v-html="t(c.body)" />
          <p class="links">
            <a v-for="l in c.links" :key="l.href" :href="l.href" v-bind="l.href.startsWith('#') ? {} : { target: '_blank', rel: 'noopener' }">{{ t(l.label) }}</a>
          </p>
        </div>
        <dl class="facts">
          <div v-for="f in c.facts" :key="f.k.en"><dt>{{ t(f.k) }}</dt><dd>{{ t(f.v) }}</dd></div>
        </dl>
      </article>
    </section>

    <h2 id="cp1" class="section-title anchor">{{ L('CP1: the six ATM functionalities and their sub-functionalities') }}</h2>
    <p class="small muted">{{ L('Mandatory today under Regulation (EU) 2021/116 – sub-functionalities, who must deploy them and by when. The number after the deadline is how many LFV projects contributed (see the ATM Master Plan page).') }}</p>
    <section class="card ref">
      <div v-for="f in cp1" :key="f.id" :id="`cp1-${f.id}`" class="ref-block anchor">
        <div class="ref-head">
          <span class="sdo-num">{{ f.id }}</span>
          <h3>{{ t(f.name) }}</h3>
        </div>
        <div v-for="x in f.sub" :key="x.id" :id="`cp1-${x.id.replaceAll('.', '-')}`" class="ref-row anchor">
          <strong class="rid">{{ x.id }}</strong>
          <span class="small">{{ t(x.name) }} <span class="tiny muted">– {{ t(x.scope) }}</span></span>
          <span class="rcount tiny" :class="{ muted: !cp1Count[x.id] }">
            {{ L('by {y}', { y: x.deadline.slice(0, 4) }) }}
            <RouterLink v-if="cp1Count[x.id]" to="/atm-plan#cp1" :title="L('{n} LFV project(s)', { n: cp1Count[x.id] })"> · {{ cp1Count[x.id] }} LFV</RouterLink>
          </span>
        </div>
      </div>
    </section>

    <h2 id="sdos" class="section-title anchor">{{ L('The ten SDOs and their deployment actions') }}</h2>
    <p class="small muted">{{ L('From the ATM Master Plan 2025. The number after each action is how many LFV projects contribute to it.') }}</p>
    <section class="card ref">
      <div v-for="s in sdos" :key="s.id" :id="`sdo-${s.number}`" class="ref-block anchor">
        <div class="ref-head">
          <span class="sdo-num">SDO {{ s.number }}</span>
          <h3>{{ t(s.name) }}</h3>
          <a v-for="f in cp2For(s.id)" :key="f.id" :href="`#cp2-${f.id}`" class="badge" :title="t(f.name)">CP2 {{ f.id }}</a>
        </div>
        <div v-for="a in s.actions" :key="a.id" :id="`da-${a.id.replace('.', '-')}`" class="ref-row anchor">
          <strong class="rid">{{ a.id }}</strong>
          <span class="small">{{ t(a.text) }}</span>
          <RouterLink v-if="count[a.id]" to="/atm-plan" class="rcount tiny" :title="L('{n} LFV project(s)', { n: count[a.id] })">{{ count[a.id] }} LFV</RouterLink>
          <span v-else class="rcount tiny muted">–</span>
        </div>
      </div>
    </section>

    <h2 id="cp2" class="section-title anchor">{{ L('CP2 (proposal): the seven functionalities') }}</h2>
    <p class="small muted">{{ L('Not yet adopted. Each functionality implements the deployment actions shown.') }}</p>
    <section class="card ref">
      <div v-for="f in cp2Functionalities" :key="f.id" :id="`cp2-${f.id}`" class="ref-block anchor">
        <div class="ref-head">
          <span class="sdo-num">CP2 {{ f.id }}</span>
          <h3>{{ t(f.name) }}</h3>
          <a :href="`#sdo-${sdoById[f.sdo].number}`" class="badge">SDO {{ sdoById[f.sdo].number }}</a>
        </div>
        <div v-for="sub in f.sub" :key="sub.id" :id="`cp2-${sub.id.replaceAll('.', '-')}`" class="ref-row anchor">
          <strong class="rid">{{ sub.id }}</strong>
          <span class="small">{{ t(sub.name) }}</span>
          <span class="rcount tiny">
            <a v-for="d in sub.sdo_actions" :key="d" :href="`#da-${d.replace('.', '-')}`" class="dlink">{{ d }}</a>
          </span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { locale, L } from '../lib/i18n.js'
import { projects, sdos, sdoById, cp2Functionalities, reference, t } from '../lib/data.js'

const STATUS = {
  research: { en: 'Research – not binding', sv: 'Forskning – inte bindande' },
  plan: { en: 'Agreed plan – not law', sv: 'Gemensam plan – inte lag' },
  law: { en: 'Law in force', sv: 'Gällande lag' },
  proposal: { en: 'Proposal – not yet law', sv: 'Förslag – ännu inte lag' },
}
const CONCEPTS = [
  {
    key: 'sesar', status: 'research',
    when: { lines: [{ en: 'SESAR 1 · 2008–2016', sv: 'SESAR 1 · 2008–2016' }, { en: 'SESAR 2020 · 2016–2023', sv: 'SESAR 2020 · 2016–2023' }, { en: 'SESAR 3 · from 2022', sv: 'SESAR 3 · från 2022' }] },
    kind: { en: 'Research', sv: 'Forskning' },
    title: { en: 'SESAR', sv: 'SESAR' },
    body: {
      en: `The Single European Sky ATM Research programme: the EU's joint effort to modernise air traffic management – a partnership of the EU, Eurocontrol and the industry, in which air navigation service providers such as LFV take part. Projects mature ideas step by step, from exploratory research to large-scale demonstrations. A concept that passes V3 becomes a <strong>SESAR solution</strong> with an ID such as PJ.02-W2-21.1.`,
      sv: `Single European Sky ATM Research: EU:s gemensamma satsning för att modernisera flygtrafikledningen – ett partnerskap mellan EU, Eurocontrol och industrin, där flygtrafiktjänstleverantörer som LFV deltar. Projekten mognar idéer steg för steg, från utforskande forskning till storskaliga demonstrationer. Ett koncept som klarar V3 blir en <strong>SESAR-lösning</strong> med en beteckning som PJ.02-W2-21.1.`,
    },
    facts: [
      { k: { en: 'Run by', sv: 'Drivs av' }, v: { en: 'SESAR Joint Undertaking', sv: 'SESAR Joint Undertaking' } },
      { k: { en: 'Maturity', sv: 'Mognad' }, v: { en: 'TRL 1–9, or V1 concept → V2 feasibility → V3 pre-industrial', sv: 'TRL 1–9, eller V1 koncept → V2 genomförbarhet → V3 förindustriell' } },
    ],
    links: [{ href: 'https://www.sesarju.eu', label: { en: 'SESAR Joint Undertaking ↗', sv: 'SESAR Joint Undertaking ↗' } }],
  },
  {
    key: 'mp', status: 'plan',
    when: { k: { en: 'Edition', sv: 'Utgåva' }, lines: [{ en: '2025', sv: '2025' }] },
    kind: { en: 'Plan', sv: 'Plan' },
    title: { en: 'The European ATM Master Plan', sv: 'Den europeiska ATM-masterplanen' },
    body: {
      en: `The roadmap for modernising ATM that the EU, its Member States and the aviation industry agree on, updated every few years. It says which SESAR solutions should be deployed, by whom and by when, and which research is still needed. It is not law on its own – it is the shared plan that the Common Projects and funding are based on.`,
      sv: `Den färdplan för att modernisera flygtrafikledningen som EU, medlemsstaterna och flygbranschen kommer överens om, och som uppdateras med några års mellanrum. Den anger vilka SESAR-lösningar som ska införas, av vem och när, och vilken forskning som fortfarande behövs. Masterplanen är inte lag i sig – den är den gemensamma plan som Common Projects och finansieringen bygger på.`,
    },
    facts: [
      { k: { en: 'Agreed by', sv: 'Beslutas av' }, v: { en: 'The EU, its Member States and the aviation industry', sv: 'EU, medlemsstaterna och flygbranschen' } },
      { k: { en: 'Structure', sv: 'Uppbyggnad' }, v: { en: 'Ten SDOs, each with deployment actions', sv: 'Tio SDO:er, var och en med införandeåtgärder' } },
    ],
    links: [
      { href: 'https://www.sesarju.eu/sites/default/files/documents/reports/European%20ATM%20Master%20Plan%202025.pdf', label: { en: 'ATM Master Plan 2025 (PDF) ↗', sv: 'ATM-masterplanen 2025 (PDF) ↗' } },
      { href: 'https://www.sesarju.eu/masterplan', label: { en: 'Master Plan portal ↗', sv: 'Masterplanens portal ↗' } },
    ],
  },
  {
    key: 'cp1', status: 'law',
    when: { k: { en: 'Deadlines', sv: 'Tidsfrister' }, lines: [{ en: '2022–2027', sv: '2022–2027' }] },
    kind: { en: 'Regulation', sv: 'Förordning' },
    title: { en: 'Common Project 1 (CP1)', sv: 'Common Project 1 (CP1)' },
    body: {
      en: `Makes six ATM functionalities, split into <strong>20 sub-functionalities</strong>, mandatory for named airports, air navigation service providers, the Network Manager and airspace users. Stockholm-Arlanda is one of the named airports, so LFV must deploy extended arrival management, departure management, the airport operations plan, airport safety nets and SWIM there – and as an air navigation service provider LFV is also bound by free route, network management and trajectory sharing.`,
      sv: `Gör sex ATM-funktioner, uppdelade i <strong>20 delfunktioner</strong>, obligatoriska för angivna flygplatser, flygtrafiktjänstleverantörer, nätverksförvaltaren och luftrumsanvändare. Stockholm-Arlanda är en av de namngivna flygplatserna, så LFV måste införa utökad ankomstplanering, avgångsplanering, den operativa flygplatsplanen, säkerhetsnät på flygplatsen och SWIM där – och som flygtrafiktjänstleverantör omfattas LFV också av fri ruttplanering, nätverksstyrning och delning av trajektorier.`,
    },
    facts: [
      { k: { en: 'Legal act', sv: 'Rättsakt' }, v: { en: 'Implementing Regulation (EU) 2021/116; replaced the Pilot Common Project from 2014', sv: 'Genomförandeförordning (EU) 2021/116; ersatte Pilot Common Project från 2014' } },
      { k: { en: 'Coordinated by', sv: 'Samordnas av' }, v: { en: 'SESAR Deployment Manager', sv: 'SESAR Deployment Manager' } },
    ],
    links: [
      { href: 'https://eur-lex.europa.eu/eli/reg_impl/2021/116/oj', label: { en: 'Regulation (EU) 2021/116 on EUR-Lex ↗', sv: 'Förordning (EU) 2021/116 på EUR-Lex ↗' } },
      { href: '#cp1', label: { en: 'The six functionalities ↓', sv: 'De sex funktionerna ↓' } },
    ],
  },
  {
    key: 'sdo', status: 'plan',
    when: { k: { en: 'Deploy by', sv: 'Införs senast' }, lines: [{ en: '2035', sv: '2035' }] },
    kind: { en: 'Plan', sv: 'Plan' },
    title: { en: 'Strategic Deployment Objectives (SDOs)', sv: 'Strategic Deployment Objectives (SDO:er)' },
    body: {
      en: `The Master Plan 2025 groups what should be deployed by 2035 into ten SDOs. Each SDO is broken down into <strong>deployment actions</strong> (numbered 1.1, 2.1 and so on), and each action lists the SESAR solutions that make it possible. That is how a research project connects to the plan: if a project contributed to a listed solution, it contributes to that action.`,
      sv: `Masterplanen 2025 delar in det som ska vara infört till 2035 i tio SDO:er (strategiska införandemål). Varje SDO bryts ner i <strong>införandeåtgärder</strong> (numrerade 1.1, 2.1 osv.), och varje åtgärd listar de SESAR-lösningar som gör den möjlig. Så kopplas ett forskningsprojekt till planen: har projektet bidragit till en listad lösning, bidrar det till den åtgärden.`,
    },
    facts: [
      { k: { en: 'Part of', sv: 'Del av' }, v: { en: 'ATM Master Plan 2025', sv: 'ATM-masterplanen 2025' } },
      { k: { en: 'Content', sv: 'Innehåll' }, v: { en: '10 objectives, broken down into deployment actions', sv: '10 mål, nedbrutna i införandeåtgärder' } },
    ],
    links: [
      { href: 'https://sesarju.eu/sites/default/files/documents/reports/Strategic%20deployment%20objectives%20-%20supporting%20material.pdf', label: { en: 'SDO supporting material (PDF) ↗', sv: 'Underlag om SDO:erna (PDF) ↗' } },
      { href: '#sdos', label: { en: 'All SDOs and actions ↓', sv: 'Alla SDO:er och åtgärder ↓' } },
    ],
  },
  {
    key: 'cp2', status: 'proposal',
    when: { k: { en: 'Deployment', sv: 'Införande' }, lines: [{ en: '2028–2040', sv: '2028–2040' }] },
    kind: { en: 'Regulation (proposal)', sv: 'Förordning (förslag)' },
    title: { en: 'Common Project 2 (CP2)', sv: 'Common Project 2 (CP2)' },
    body: {
      en: `The next Common Project. The SESAR 3 Joint Undertaking has sent its <strong>proposal</strong> to the European Commission; it becomes binding only when the Commission adopts it as a regulation. Each of its seven functionalities (A–G) implements one SDO, so CP2 is in effect the mandatory part of the Master Plan's SDOs.`,
      sv: `Nästa Common Project. SESAR 3 Joint Undertaking har lämnat sitt <strong>förslag</strong> till Europeiska kommissionen; det blir bindande först när kommissionen antar det som förordning. Var och en av de sju funktionerna (A–G) genomför en SDO, så CP2 är i praktiken den obligatoriska delen av masterplanens SDO:er.`,
    },
    facts: [
      { k: { en: 'Proposed', sv: 'Föreslogs' }, v: { en: 'October 2026, by the SESAR 3 Joint Undertaking', sv: 'Oktober 2026, av SESAR 3 Joint Undertaking' } },
      { k: { en: 'Content', sv: 'Innehåll' }, v: { en: '7 functionalities (A–G), one per SDO', sv: '7 funktioner (A–G), en per SDO' } },
    ],
    links: [
      { href: 'https://www.sesarju.eu/sites/default/files/documents/CP2%20final%20proposal.pdf', label: { en: 'CP2 proposal (PDF) ↗', sv: 'CP2-förslaget (PDF) ↗' } },
      { href: '#cp2', label: { en: 'The seven functionalities ↓', sv: 'De sju funktionerna ↓' } },
    ],
  },
]

const cp1 = reference.cp1
const cp1Count = {}
for (const p of projects) for (const c of p.cp1 ?? []) cp1Count[c.sub] = (cp1Count[c.sub] ?? 0) + 1
const cp2For = (sdoId) => cp2Functionalities.filter((f) => f.sdo === sdoId)
const count = {}
for (const p of projects) for (const a of new Set(p.derived.sdo_links.map((l) => l.action))) count[a] = (count[a] || 0) + 1
</script>

<style scoped>
.pad { padding: 16px 18px; }
.flow { display: grid; grid-template-columns: 1fr auto 1fr auto 1fr auto 1fr; gap: 10px; align-items: stretch; margin-bottom: 16px; }
.step { display: grid; gap: 2px; align-content: start; padding: 10px 12px; border-radius: 8px; background: var(--surface-2); }
.step-k { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-3); font-weight: 700; }
.arrow { align-self: center; color: var(--text-3); font-size: 1.2rem; }
.concepts { padding: 2px 20px; margin-bottom: 28px; }
.concept { display: grid; grid-template-columns: 200px minmax(0, 1fr) 270px; gap: 10px 28px; align-items: start; padding: 14px 0; border-top: 1px solid var(--border); }
.concept:first-child { border-top: none; }
.c-kind { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-3); font-weight: 700; }
.c-title h2 { margin: 2px 0 4px; font-size: 1.1rem; line-height: 1.3; }
.c-when { margin: 0 0 8px; font-size: 0.84rem; font-weight: 600; color: var(--text); line-height: 1.45; font-variant-numeric: tabular-nums; }
.c-when-k { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-3); font-weight: 700; margin-right: 2px; }
.status { display: inline-block; font-size: 0.75rem; padding: 1px 8px; border-radius: 999px; border: 1px solid var(--border-strong); color: var(--text-2); white-space: nowrap; }
.status.law { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); font-weight: 600; }
.status.proposal { border-style: dashed; }
.c-body p { margin: 0 0 8px; color: var(--text-2); font-size: 0.92rem; line-height: 1.55; }
.facts { margin: 0; display: grid; gap: 8px; padding: 10px 12px; border-radius: 8px; background: var(--surface-2); }
.facts dt { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-3); font-weight: 700; }
.facts dd { margin: 1px 0 0; font-size: 0.84rem; line-height: 1.4; color: var(--text); }
.links { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 4px !important; font-weight: 500; }
.section-title { margin: 8px 0 4px; }
.ref { padding: 4px 18px; margin: 8px 0 24px; }
.ref-block { padding: 12px 0; border-top: 1px solid var(--border); display: grid; gap: 4px; }
.ref-block:first-child { border-top: none; }
.ref-head { display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline; margin-bottom: 2px; }
.ref-head h3 { margin: 0; font-size: 1rem; }
.ref-head .badge { text-decoration: none; }
.sdo-num { font-weight: 800; color: var(--accent); font-size: 0.85rem; letter-spacing: 0.03em; }
.ref-row { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 10px; align-items: baseline; padding: 4px 6px; border-radius: 6px; }
.ref-row.two { grid-template-columns: 44px minmax(0, 1fr); border-top: 1px solid var(--border); border-radius: 0; padding: 10px 6px; }
.ref-row.two:first-child { border-top: none; }
.ref-row .small { color: var(--text-2); }
.rid { font-variant-numeric: tabular-nums; }
.rcount { white-space: nowrap; }
.dlink { margin-left: 6px; }
.anchor { scroll-margin-top: 72px; }
.anchor:target { background: var(--accent-soft); }
@media (max-width: 960px) {
  .concept { grid-template-columns: 1fr; gap: 8px; }
}
@media (max-width: 900px) {
  .flow { grid-template-columns: 1fr; }
  .arrow { transform: rotate(90deg); justify-self: center; }
}
</style>
