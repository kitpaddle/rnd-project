# R&D Projects

LFV's participation in European ATM research (SESAR 2020, SESAR 3, Horizon) – 64 projects from CORDIS, how they built on
each other, what they cost, and how they connect to the European ATM Master Plan 2025 (SDOs, CP1, the CP2 proposal).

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
(and copies `index.html` to `404.html` so deep links like `/rnd-project/guide` work).

## The site

| Page | Route | What it shows |
|---|---|---|
| Projects | `/` | Stat tiles, filters (search, SDO, sort, theme, programme, status), project cards |
| Project | `/project/:id` | Summary, LFV's role, results/conclusions, Master Plan links, lineage, partners, documents |
| Timeline | `/timeline` | Bars over time, grouped by programme (default) or theme, with lineage arrows |
| ATM Master Plan | `/atm-plan` | Sankey theme → SDO → CP2, and a compact list of SDO actions with contributing projects |
| Network | `/network` | Force graph of lineage/related links; arrange by start year (default), year × theme, theme, around SDOs, by coordinator, or free |
| Funding | `/funding` | Scatter of project EU funding (x, log; circle size) vs LFV share (y), plus a sortable table |
| Partners | `/partners` | Most frequent partner organisations, countries |
| TRL | `/trl` | Heatmap of end TRL by topic/theme/programme, and start→end per project |
| Guide | `/guide` | Short explainer of SESAR, the Master Plan, SDOs, CP1, CP2, with links to the source documents; anchors `#sdo-N`, `#da-N-M`, `#cp1-AFn`, `#cp2-X` |

### Colour and grouping conventions

- **Colour = theme**, everywhere. Eight themes (`data/reference/themes.yaml`) map in fixed order to the eight slots of a
  validated categorical palette (`--th-<id>` tokens in `src/style.css`, separate light and dark values). One theme per project:
  the operational area it mainly works in.
- **Highlight**: the theme chip row (`src/components/ColorLens.vue`, state in `src/lib/lens.js`) greys out other themes on
  Timeline, Network, Funding and TRL. The selection is shared across those pages.
- **Topics** = SRIA flagships (`flagships.yaml`). A project usually has several, none is "primary", and they are never coloured.
- **Programme** (Wave 1/2/3, SESAR 2020 ER, SESAR 3, Horizon) is derived from `funding.programme` in `src/lib/data.js`.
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
- **Lineage**: `builds_on` lists predecessors – an LFV project (`project:`) or an outside one (`external:`), each with a `how`
  text and a source. "Led to" is derived automatically. `related` holds thematic links. Links were found by reading the
  projects' public documents (OSEDs, plans, final reports); each entry cites its source.
- **Funding** comes from CORDIS: `ec_max_contribution` (EU funding for the whole project, the comparable size measure),
  `total_cost` (missing for the newest SESAR 3 projects) and LFV's `ec_contribution`. CORDIS reports no LFV contribution for
  seven Wave 1 projects (PJ14-W2 I-CNSS, PJ03a SUMO, PJ04 TAM, PJ09 DCB, PJ14 EECNS, PJ17 SWIM-TI, PJ24 NCM); the site shows
  these as "not reported".

### Content rules

- Public sources only (CORDIS, SESAR JU, EUR-Lex, published deliverables). Facts confirmed directly by LFV are marked
  "Confirmation from LFV" in `sources`.
- No personal names anywhere on the site.
- Set `last_verified` when a project file is re-checked.

### Import from CORDIS

`npm run import:cordis` finds every CORDIS project where Luftfartsverket is a participant, refreshes
`data/cordis/<grant-id>.json` (dates, budget, LFV contribution, participants, public deliverables) and
creates a `draft: true` project file for any project not yet in `data/projects/`. Existing project files are never touched.
A new project needs `theme`, `flagships`, texts, TRL etc. before `draft` can be removed.

### Language

English is the primary language (all SESAR/CORDIS sources are in English). Every text field is `{ en, sv }`; Swedish will be
added in a later dedicated translation pass (with a language toggle).

## Open items

- About 10 Trafikverket-funded (TRV) projects are not in CORDIS and not yet in the data.
- Swedish translation and a language toggle.
- Re-check IRINA and ATC-TBO when CORDIS publishes their deliverables; the same goes for the 2026 SESAR 3 projects
  (no public results yet).
- Fill in LFV funding for the seven Wave 1 projects above if LFV confirms the figures.
- Update `cp2.yaml` (and the Guide text) when the Commission adopts CP2 as a regulation; update `sdo.yaml` and
  `development-priorities.yaml` when a new Master Plan edition is published.
