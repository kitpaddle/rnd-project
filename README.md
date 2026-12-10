# R&D Projects

LFV's participation in European ATM research (SESAR 2020, SESAR 3, Horizon) – 64 projects from CORDIS – and 41 national
research projects funded by Trafikverket (2019 onwards): how they built on each other, what they cost, and how they
connect to the European ATM Master Plan 2025 (SDOs, CP1, the CP2 proposal). Everything on the site comes from publicly
available sources.

Live: https://kitpaddle.github.io/rnd-project/

## Develop

```bash
npm install
npm run dev        # builds data, then Vite dev server
npm run build      # builds data, then production build to dist/
npm run preview    # serve dist/ at http://localhost:4173/rnd-project/
npm run validate   # check the YAML data only
```

## Deploy

Push to `main`. GitHub Actions (`.github/workflows/deploy.yml`) builds and publishes to GitHub Pages
(and copies `index.html` to `404.html` so deep links like `/rnd-project/sesar-explained` work).

## The site

Menu order (grouped by question, with dividers): Projects · Timeline · Network | ATM Master Plan | Funding · Partners | SESAR Explained.

| Page | Route | What it shows |
|---|---|---|
| Projects | `/` | Stat tiles, filters (search, SDO, sort, theme, programme, status), project cards |
| Project | `/project/:id` | Summary, LFV's role, results/conclusions, Master Plan links, lineage, partners, documents |
| Timeline | `/timeline` | Bars over time, grouped by theme (default) or programme, with lineage arrows |
| ATM Master Plan | `/atm-plan` | Title "From research to deployment": timeline strip, CP1 sub-functionalities with contributing projects, then Sankey theme → SDO → CP2 and the SDO action list |
| Network | `/network` | Force graph of lineage/related links; arrange by year × theme (default), start year, theme, around SDOs, by coordinator, or free |
| Funding | `/funding` | Scatter of project EU funding (x, log; circle size) vs LFV share (y), plus a sortable table |
| Partners | `/partners` | Most frequent partner organisations, countries |
| TRL (hidden 2026-12-10 until TRL values are reviewed; route and menu link commented out) | `/trl` | Heatmap of end TRL by topic/theme/programme, and start→end per project |
| SESAR Explained | `/sesar-explained` (old `/guide` redirects) | Explainer of SESAR, the Master Plan, CP1, SDOs, CP2 (GuidePage.vue), with links to the source documents; anchors `#sdo-N`, `#da-N-M`, `#cp1-AFn`, `#cp2-X` |

### Colour and grouping conventions

- **Colour = theme**, everywhere. Eight themes (`data/reference/themes.yaml`) map in fixed order to the eight slots of a
  validated categorical palette (`--th-<id>` tokens in `src/style.css`, separate light and dark values). One theme per project:
  the operational area it mainly works in.
- **Highlight**: the theme chip row (`src/components/ColorLens.vue`, state in `src/lib/lens.js`) greys out other themes on
  Timeline, Network, Funding and TRL. The selection is shared across those pages.
- **Topics** = SRIA flagships (`flagships.yaml`). A project usually has several, none is "primary", and they are never coloured.
- **Programme** (Wave 1/2/3, SESAR 2020 ER, SESAR 3, Horizon, Trafikverket) is derived from the first `funding` entry in
  `src/lib/data.js` – `funder: trafikverket` gives the Trafikverket group.
- The SDO → CP2 Sankey splits a project's weight equally over its SDOs.

## Data

All project data lives in the repo as YAML and is bundled into the site at build time.

```
data/
  cordis/              facts per EU project from CORDIS (generated – npm run import:cordis)
  projects/            one file per project (<id>.yaml) – see _template.yaml
  reference/
    themes.yaml                   the 8 themes (id, name, short name, description) – order = colour order
    sdo.yaml                      Strategic Deployment Objectives 1–10 with actions → SESAR solutions (Master Plan 2025)
    development-priorities.yaml   Phase D development priorities (IR/AR/FR) → SRIA flagships
    flagships.yaml                SRIA flagships – used as project topics
    eoc.yaml                      Essential Operational Changes
    cp1.yaml                      Common Project One, AF1–AF6 (in force)
    cp2.yaml                      Common Project 2 proposal (Oct 2026), sub-functionalities → SDO actions
    organisations.yaml            organisation registry (projects refer to these ids)
```

`scripts/build-data.mjs` validates everything (enums, references, required fields incl. `theme`) and writes
`src/generated/data.json`. It runs automatically before `dev` and `build`.

- **SDO links** come in two kinds: **official** (a project's `sesar_solutions` match solutions listed under an SDO action)
  and **assessed** (`sdo_assessed`, with a required rationale). CP2 links are derived from the SDO links.
  The site does not show which kind a link is – only the rationale text, on project pages.
- **CP1 links** (`cp1` in a project file) are assessed links to CP1 sub-functionalities (`cp1.yaml`, 20 subs from
  Regulation (EU) 2021/116 with deadlines and whether Stockholm-Arlanda is named): `{ sub, kind, rationale }`, where
  kind is `matured` (research that matured the capability), `demonstrated` (large-scale/live demonstration) or `beyond`
  (next step building on it). Shown on the ATM Master Plan page, SESAR Explained and project pages.
- **Lineage**: `builds_on` lists predecessors – an LFV project (`project:`) or an outside one (`external:`), each with a `how`
  text and a source. "Led to" is derived automatically. `related` holds thematic links. Links were found by reading the
  projects' public documents (OSEDs, plans, final reports); each entry cites its source.
- **Funding** comes from CORDIS: `ec_max_contribution` (EU funding for the whole project, the comparable size measure),
  `total_cost` (missing for the newest SESAR 3 projects) and LFV's `ec_contribution`. CORDIS reports no LFV contribution for
  seven Wave 1 projects (PJ14-W2 I-CNSS, PJ03a SUMO, PJ04 TAM, PJ09 DCB, PJ14 EECNS, PJ17 SWIM-TI, PJ24 NCM); the site shows
  these as "not reported".

### Trafikverket (national funding)

- **Trafikverket-only projects** (`funding[0].funder: trafikverket`) come from Trafikverket's research register FUD-info
  (aviation portfolio, LFV as performer, start 2019 or later) plus BÄVER (not yet in the register). `fudinfo_id` links the
  project page; `grant_id` holds the TRV case number when a published report gives it. Partners are hand-written in
  `organisations` (ids in `organisations.yaml`, with `cordis_id` where the same organisation appears in CORDIS) and are
  merged into the Partners page. These projects have no EU figures and are left out of the Funding page.
- **Co-funded SESAR/Horizon projects** have a second `funding` entry for Trafikverket (with a `note`): the LFV programmes
  "SESAR 2020" (Wave 1, FUD-info 3778), "LFV SESAR 2020" (Wave 2, 4809), "LFV SESAR3" (5272) and separate entries for
  HAIKU, AiRMOUR, AWARE and DEEPFLOW. LFV's Wave 1 and Wave 2 final reports to Trafikverket are linked on those projects.
- Automation Programme II is registered as five projects (umbrella + areas A–D) and is one entry here.
- Links between Trafikverket and SESAR projects are assessed from the reports; each cites its basis in `how`/`note`.
  Documented ones: UTM-CITY → CORUS-XUAM (UTM Explore), CORUS-XUAM → PAAM, AAP → AAP 2, UTM-CITY → ART.
- Several Trafikverket projects past their end date are still "ongoing" in the register with no report; they are marked
  completed with `conclusions.pending_reason`. Recheck them when reports appear.
- Trafikverket projects before 2019 (about 45 in FUD-info, many pre-studies) are out of scope.

### Content rules

- Public sources only: CORDIS and its public deliverables, Trafikverket's FUD-info register and the reports published
  there, SESAR JU, EUR-Lex, lfv.se and partners' public pages. Nothing from internal or unpublished material.
- Every project file lists its `sources`: a URL, or the title of a public document (usually linked under `documents`
  or published on the CORDIS / FUD-info page that is also listed).
- No personal names anywhere on the site.
- Set `last_verified` when a project file is re-checked.

### Import from CORDIS

`npm run import:cordis` finds every CORDIS project where Luftfartsverket is a participant, refreshes
`data/cordis/<grant-id>.json` (dates, budget, LFV contribution, participants, public deliverables) and
creates a `draft: true` project file for any project not yet in `data/projects/`. Existing project files are never touched.
A new project needs `theme`, `flagships`, texts, TRL etc. before `draft` can be removed.

### Language

English is the default and source language; Swedish is a full translation, switched with the EN/SV toggle in the header
(remembered in `localStorage`).

- **Data:** every text field is `{ en, sv }`. `t()` in `src/lib/i18n.js` picks the current language and falls back to
  English. When you add or change an English text, add the Swedish too. `python scripts/i18n-tool.py export <files>`
  lists texts without `sv`; `python scripts/i18n-tool.py apply <translations.json>` inserts them next to `en` without
  reformatting the file (JSON shape: `{ "data/projects/x.yaml": { "summary.short": "...", ... } }`).
- **UI strings:** wrapped in `L('English text')` in the components; the Swedish is in `src/lib/sv.js`, keyed by the
  English text (`{name}` placeholders allowed). A missing key shows the English. Longer intros are constants
  (`INTRO`, `LEGEND`, …) passed to `L()`. SESAR Explained (GuidePage.vue) keeps its concept rows as `{ en, sv }` data
  in the script; its intro flow has a Swedish copy in the template.
- Changing language re-renders the current page (`<RouterView :key="locale">`).

## Open items

- Trafikverket projects without published reports (COLA II, OWL, AI-assisted ATC PhD, autonomous ATS framework, ART,
  PAAM, QRA, ELFLYSVE, ATM & future airspace integration, HCL Aurora, TMA KPIs, Safe Integration of UA, ELV,
  cross-domain validation, and ongoing AI-PRAT, MONAD, DITA RTS, BÄVER): add conclusions when reports appear.
- DAA (Detect and Avoid within air mobility) and GRÄNSLAND are not in FUD-info and have no public sources yet;
  AI-SMARTSCRIPT was a proposal. Add them when public.
- PJ05-W2 DTT: our conclusions (from the VALR) say abnormal situations were not part of the COOPANS exercise, but LFV's
  Wave 2 report to Trafikverket says nominal and non-nominal scenarios were tested – recheck the VALR.
- Re-check IRINA and ATC-TBO when CORDIS publishes their deliverables; the same goes for the 2026 SESAR 3 projects
  (no public results yet).
- LFV funding for the seven Wave 1 projects above: fill in if a public source (CORDIS or a published report) gives the
  figures. LFV's Wave 1 report to Trafikverket describes LFV work in PJ17 (SWIM runtime registry, now in pj17-swim-ti)
  but not in the other six.
- Update `cp2.yaml` (and the SESAR Explained text) when the Commission adopts CP2 as a regulation; update `sdo.yaml` and
  `development-priorities.yaml` when a new Master Plan edition is published.
