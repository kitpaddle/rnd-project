# R&D Projects

Overview of the department's past and current research projects – browse, filter and visualise them.

Live: https://kitpaddle.github.io/rnd-project/

## Develop

```bash
npm install
npm run dev
```

## Deploy

Push to `main`. GitHub Actions (`.github/workflows/deploy.yml`) builds and publishes to GitHub Pages.

## Data

All project data lives in the repo as YAML and is bundled into the site at build time.

```
data/
  cordis/              facts per EU project from CORDIS (generated – npm run import:cordis)
  projects/            one file per project (<id>.yaml) – see _template.yaml
  reference/
    sdo.yaml                      Strategic Deployment Objectives 1–10 with actions → SESAR solutions (Master Plan 2025)
    development-priorities.yaml   Phase D development priorities (IR/AR/FR) → SRIA flagships
    flagships.yaml                SRIA flagships – used as project topics
    eoc.yaml                      Essential Operational Changes
    cp1.yaml                      Common Project One, AF1–AF6 (in force)
    cp2.yaml                      Common Project 2 proposal (Oct 2026), sub-functionalities → SDO actions
    organisations.yaml            organisation registry (projects refer to these ids)
```

`scripts/build-data.mjs` validates everything (enums, references, required fields) and writes
`src/generated/data.json`. It runs automatically before `dev` and `build`; run `npm run validate` to check only.

SDO links come in two kinds: **official** (a project's `sesar_solutions` match solutions listed under an SDO action)
and **assessed** (`sdo_assessed`, with a required rationale – e.g. TRV projects without SESAR solutions).
Lineage: `builds_on` lists predecessors (in the database or external); "led to" is derived automatically.

### Import from CORDIS

`npm run import:cordis` finds every CORDIS project where Luftfartsverket is a participant, refreshes
`data/cordis/<grant-id>.json` (dates, budget, LFV contribution, participants, public deliverables) and
creates a `draft: true` project file for any project not yet in `data/projects/`. Existing project files are never touched.

### Language

English is the primary language (all SESAR/CORDIS sources are in English). Every text field is `{ en, sv }`; Swedish will be added in a later dedicated translation pass.
