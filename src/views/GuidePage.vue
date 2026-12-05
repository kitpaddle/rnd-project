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

    <RegTimeline :anchors="{ cp1: '#cp1', sdos: '#sdos', cp2: '#cp2' }" />

    <section class="cards">
      <article class="card pad">
        <h2>SESAR</h2>
        <p>Single European Sky ATM Research: EU:s gemensamma forskningssatsning för att modernisera flygtrafikledningen.
          Den drivs av <strong>SESAR Joint Undertaking</strong>, ett partnerskap mellan EU, Eurocontrol och industrin, där även
          flygtrafiktjänstleverantörer som LFV ingår. Forskningen har bedrivits i tre program: SESAR 1 (2008–2016), <strong>SESAR 2020</strong>
          (2016–2023, i Wave 1, Wave 2, Wave 3, mycket stora demonstrationer och utforskande forskning) och <strong>SESAR 3</strong> (från 2022).</p>
        <p>Projekten mognar idéer steg för steg, från utforskande forskning till storskaliga demonstrationer. Mognaden mäts på
          TRL-skalan (1–9) eller med SESAR:s V-faser (V1 koncept, V2 genomförbarhet, V3 förindustriell). Ett koncept som klarar V3 blir en
          <strong>SESAR-lösning</strong> med en beteckning som PJ.02-W2-21.1.</p>
        <p class="links"><a href="https://www.sesarju.eu" target="_blank" rel="noopener">SESAR Joint Undertaking ↗</a></p>
      </article>

      <article class="card pad">
        <h2>Den europeiska ATM-masterplanen</h2>
        <p>Den färdplan för att modernisera flygtrafikledningen som EU, medlemsstaterna och flygbranschen kommer överens om. Den uppdateras
          med några års mellanrum; webbplatsen utgår från <strong>2025 års utgåva</strong>. Den anger vilka SESAR-lösningar som ska införas, av vem och när,
          och vilken forskning som fortfarande behövs.</p>
        <p>Masterplanen är inte lag i sig. Den är den gemensamma plan som regleringen (Common Projects) och finansieringen bygger på.</p>
        <p class="links">
          <a href="https://www.sesarju.eu/sites/default/files/documents/reports/European%20ATM%20Master%20Plan%202025.pdf" target="_blank" rel="noopener">ATM-masterplanen 2025 (PDF) ↗</a>
          <a href="https://www.sesarju.eu/masterplan" target="_blank" rel="noopener">Masterplanens portal ↗</a>
        </p>
      </article>

      <article class="card pad">
        <h2>Common Project 1 (CP1)</h2>
        <p>En EU-förordning, <strong>genomförandeförordning (EU) 2021/116</strong>, som gör sex ATM-funktioner obligatoriska för
          angivna flygplatser, flygtrafiktjänstleverantörer, nätverksförvaltaren och luftrumsanvändare, med tidsfrister. Den ersatte
          det tidigare Pilot Common Project från 2014. SESAR Deployment Manager samordnar införandet.</p>
        <p>De sex funktionerna är uppdelade i <strong>20 delfunktioner</strong> med tidsfrister 2022–2027. Stockholm-Arlanda
          är en av de namngivna flygplatserna, så LFV måste införa utökad ankomstplanering, avgångsplanering, den operativa
          flygplatsplanen, säkerhetsnät på flygplatsen och SWIM där – och som flygtrafiktjänstleverantör omfattas LFV också
          av fri ruttplanering, nätverksstyrning och delning av trajektorier.</p>
        <p class="links">
          <a href="https://eur-lex.europa.eu/eli/reg_impl/2021/116/oj" target="_blank" rel="noopener">Förordning (EU) 2021/116 på EUR-Lex ↗</a>
          <a href="#cp1">De sex funktionerna ↓</a>
        </p>
      </article>

      <article class="card pad">
        <h2>Strategic Deployment Objectives (SDO:er)</h2>
        <p>Masterplanen 2025 delar in det som ska vara infört till 2035 i <strong>tio SDO:er</strong> (strategiska införandemål). Varje SDO bryts ner i
          <strong>införandeåtgärder</strong> (numrerade 1.1, 2.1 osv.), och varje åtgärd listar de SESAR-lösningar som gör den möjlig.
          Så kopplas ett forskningsprojekt till planen: har projektet bidragit till en listad lösning, bidrar det till den åtgärden.</p>
        <p class="links">
          <a href="https://sesarju.eu/sites/default/files/documents/reports/Strategic%20deployment%20objectives%20-%20supporting%20material.pdf" target="_blank" rel="noopener">Underlag om SDO:erna (PDF) ↗</a>
          <a href="#sdos">Alla SDO:er och åtgärder ↓</a>
        </p>
      </article>

      <article class="card pad">
        <h2>Common Project 2 (CP2)</h2>
        <p>Nästa Common Project. SESAR 3 Joint Undertaking lämnade sitt <strong>förslag</strong> till Europeiska kommissionen i
          oktober 2026; det blir bindande först när kommissionen antar det som förordning. Införandet planeras till
          <strong>2028–2040</strong>. Var och en av de sju funktionerna (A–G) genomför en SDO, så CP2 är i praktiken den obligatoriska delen av masterplanens SDO:er.</p>
        <p class="links">
          <a href="https://www.sesarju.eu/sites/default/files/documents/CP2%20final%20proposal.pdf" target="_blank" rel="noopener">CP2-förslaget (PDF) ↗</a>
          <a href="#cp2">De sju funktionerna ↓</a>
        </p>
      </article>

      <article class="card pad">
        <h2>Hur webbplatsen kopplar projekten till planen</h2>
        <ul>
          <li><span class="badge official">Officiell</span> koppling: LFV:s projekt bidrog till en SESAR-lösning som masterplanen listar under en införandeåtgärd.</li>
          <li><span class="badge assessed">Bedömd</span> koppling: vår egen bedömning där det inte finns någon listad lösning, med motiveringen på projektsidan.</li>
          <li>CP2-kopplingarna följer av SDO-kopplingarna: ett projekt som är kopplat till en SDO-åtgärd kopplas till den CP2-funktion som genomför den.</li>
          <li><strong>Teman</strong> (färgerna) är webbplatsens egen indelning efter verksamhetsområde. <strong>Ämnen</strong> är SESAR:s forskningsflaggskepp ur den strategiska forsknings- och innovationsagendan (SRIA).</li>
          <li><strong>Trafikverket</strong> finansierar LFV:s nationella flygforskning och samfinansierar LFV:s arbete i många SESAR-projekt. Projekt som bara finansieras av Trafikverket har oftast inga SESAR-lösningar, så deras kopplingar till planen är bedömda.</li>
        </ul>
        <p class="links"><RouterLink to="/atm-plan">Se LFV:s projekt mot planen →</RouterLink></p>
      </article>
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

    <RegTimeline :anchors="{ cp1: '#cp1', sdos: '#sdos', cp2: '#cp2' }" />

    <section class="cards">
      <article class="card pad">
        <h2>SESAR</h2>
        <p>The Single European Sky ATM Research programme: the EU's joint research effort to modernise air traffic management.
          It is run by the <strong>SESAR Joint Undertaking</strong>, a partnership of the EU, Eurocontrol and the industry, including
          air navigation service providers such as LFV. Research has run in three programmes: SESAR 1 (2008–2016), <strong>SESAR 2020</strong>
          (2016–2023, in Wave 1, Wave 2, Wave 3, very large demonstrations and exploratory research) and <strong>SESAR 3</strong> (from 2022).</p>
        <p>Projects mature ideas step by step, from exploratory research to large-scale demonstrations. Maturity is measured on the
          TRL scale (1–9) or the SESAR V-phases (V1 concept, V2 feasibility, V3 pre-industrial). A concept that passes V3 becomes a
          <strong>SESAR solution</strong> with an ID such as PJ.02-W2-21.1.</p>
        <p class="links"><a href="https://www.sesarju.eu" target="_blank" rel="noopener">SESAR Joint Undertaking ↗</a></p>
      </article>

      <article class="card pad">
        <h2>The European ATM Master Plan</h2>
        <p>The roadmap that the EU, its Member States and the aviation industry agree on for modernising ATM. It is updated every few
          years; this site uses the <strong>2025 edition</strong>. It says which SESAR solutions should be deployed, by whom and by when,
          and which research is still needed.</p>
        <p>The Master Plan is not law on its own. It is the shared plan that regulations (the Common Projects) and funding are based on.</p>
        <p class="links">
          <a href="https://www.sesarju.eu/sites/default/files/documents/reports/European%20ATM%20Master%20Plan%202025.pdf" target="_blank" rel="noopener">ATM Master Plan 2025 (PDF) ↗</a>
          <a href="https://www.sesarju.eu/masterplan" target="_blank" rel="noopener">Master Plan portal ↗</a>
        </p>
      </article>

      <article class="card pad">
        <h2>Common Project 1 (CP1)</h2>
        <p>An EU regulation, <strong>Implementing Regulation (EU) 2021/116</strong>, that makes six ATM functionalities mandatory for
          specified airports, air navigation service providers, the Network Manager and airspace users, with deadlines. It replaced the
          earlier Pilot Common Project from 2014. Coordinating its deployment is the job of the SESAR Deployment Manager.</p>
        <p>The six functionalities are split into <strong>20 sub-functionalities</strong> with deadlines from 2022 to 2027.
          Stockholm-Arlanda is one of the named airports, so LFV must deploy extended arrival management, departure
          management, the airport operations plan, airport safety nets and SWIM there – and as an air navigation service
          provider LFV is also bound by free route, network management and trajectory sharing.</p>
        <p class="links">
          <a href="https://eur-lex.europa.eu/eli/reg_impl/2021/116/oj" target="_blank" rel="noopener">Regulation (EU) 2021/116 on EUR-Lex ↗</a>
          <a href="#cp1">The six functionalities ↓</a>
        </p>
      </article>

      <article class="card pad">
        <h2>Strategic Deployment Objectives (SDOs)</h2>
        <p>The Master Plan 2025 groups what should be deployed by 2035 into <strong>ten SDOs</strong>. Each SDO is broken down into
          <strong>deployment actions</strong> (numbered 1.1, 2.1 and so on), and each action lists the SESAR solutions that make it possible.
          That is how a research project connects to the plan: if a project contributed to a listed solution, it contributes to that action.</p>
        <p class="links">
          <a href="https://sesarju.eu/sites/default/files/documents/reports/Strategic%20deployment%20objectives%20-%20supporting%20material.pdf" target="_blank" rel="noopener">SDO supporting material (PDF) ↗</a>
          <a href="#sdos">All SDOs and actions ↓</a>
        </p>
      </article>

      <article class="card pad">
        <h2>Common Project 2 (CP2)</h2>
        <p>The next Common Project. The SESAR 3 Joint Undertaking sent its <strong>proposal</strong> to the European Commission in
          October 2026; it becomes binding only when the Commission adopts it as a regulation. Deployment is planned for
          <strong>2028–2040</strong>. Its seven functionalities (A–G) each implement one SDO, so CP2 is in effect the mandatory part of the Master Plan's SDOs.</p>
        <p class="links">
          <a href="https://www.sesarju.eu/sites/default/files/documents/CP2%20final%20proposal.pdf" target="_blank" rel="noopener">CP2 proposal (PDF) ↗</a>
          <a href="#cp2">The seven functionalities ↓</a>
        </p>
      </article>

      <article class="card pad">
        <h2>How this site links projects to the plan</h2>
        <ul>
          <li><span class="badge official">Official</span> link: LFV's project contributed to a SESAR solution that the Master Plan lists under a deployment action.</li>
          <li><span class="badge assessed">Assessed</span> link: our own judgement where no listed solution exists, with the reasoning on the project page.</li>
          <li>CP2 links follow from the SDO links: a project linked to an SDO action is linked to the CP2 functionality that implements it.</li>
          <li><strong>Themes</strong> (the colours) are this site's own grouping by operational area. <strong>Topics</strong> are the SESAR research flagships from the Strategic Research and Innovation Agenda.</li>
          <li><strong>Trafikverket</strong> funds LFV's national aviation research and co-funds LFV's work in many SESAR projects. Projects funded only by Trafikverket usually have no SESAR solutions, so their links to the plan are assessed.</li>
        </ul>
        <p class="links"><RouterLink to="/atm-plan">See LFV's projects against the plan →</RouterLink></p>
      </article>
    </section>

    </template>

    <h2 id="cp1" class="section-title anchor">{{ L('CP1: the six ATM functionalities and their sub-functionalities') }}</h2>
    <p class="small muted">{{ L('Mandatory today under Regulation (EU) 2021/116 – sub-functionalities, who must deploy them and by when. The number after the deadline is how many LFV projects contributed (see the ATM Master Plan page).') }}</p>
    <section class="card ref">
      <div v-for="f in cp1" :key="f.id" :id="`cp1-${f.id}`" class="ref-block anchor">
        <div class="ref-head">
          <span class="sdo-num">{{ f.id }}</span>
          <h3>{{ t(f.name) }}</h3>
        </div>
        <div v-for="x in f.sub" :key="x.id" class="ref-row">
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
        <div v-for="sub in f.sub" :key="sub.id" class="ref-row">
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
import RegTimeline from '../components/RegTimeline.vue'
import { projects, sdos, sdoById, cp2Functionalities, reference, t } from '../lib/data.js'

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
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 14px; margin-bottom: 28px; }
.cards h2 { margin: 0 0 6px; font-size: 1.1rem; }
.cards p, .cards li { color: var(--text-2); font-size: 0.92rem; line-height: 1.55; }
.cards p { margin: 0 0 8px; }
.cards ul { margin: 0 0 8px; padding-left: 18px; display: grid; gap: 6px; }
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
@media (max-width: 900px) {
  .flow { grid-template-columns: 1fr; }
  .arrow { transform: rotate(90deg); justify-self: center; }
}
</style>
