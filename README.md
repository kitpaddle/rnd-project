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
  projects/            one file per project (<id>.yaml) – see _template.yaml
  reference/
    sdo.yaml                      Strategic Deployment Objectives 1–10 with actions → SESAR solutions (Master Plan 2025)
    development-priorities.yaml   Phase D development priorities (IR/AR/FR) → SRIA flagships
    flagships.yaml                SRIA flagships – used as project topics
    eoc.yaml                      Essential Operational Changes
    cp1.yaml                      Common Project One, AF1–AF6
    organisations.yaml            organisation registry (projects refer to these ids)
```

`scripts/build-data.mjs` validates everything (enums, references, required fields) and writes
`src/generated/data.json`. It runs automatically before `dev` and `build`; run `npm run validate` to check only.

SDO links are derived: a project's `sesar_solutions` are matched against the solutions listed under each SDO action.
