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

Projects are currently loaded at runtime from a published Google Sheet (CSV), see `src/utils/csvFetcher.js`.
