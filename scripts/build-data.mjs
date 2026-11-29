// Läser data/reference/*.yaml och data/projects/*.yaml, kontrollerar dem
// och skriver src/generated/data.json som sidan importerar.
// Körs automatiskt före `npm run dev` och `npm run build`. Kör `npm run validate` för att bara kontrollera.

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'data')
const checkOnly = process.argv.includes('--check')

const load = (file) => parse(readFileSync(file, 'utf8'), { schema: 'core' })
const ref = (name) => load(join(dataDir, 'reference', `${name}.yaml`)) ?? []

const reference = {
  flagships: ref('flagships'),
  sdo: ref('sdo'),
  eoc: ref('eoc'),
  cp1: ref('cp1'),
  developmentPriorities: ref('development-priorities'),
  organisations: ref('organisations'),
}

const ids = (list) => new Set(list.map((x) => x.id))
const known = {
  flagship: ids(reference.flagships),
  eoc: ids(reference.eoc),
  cp1: ids(reference.cp1),
  org: ids(reference.organisations),
  sdoAction: new Set(reference.sdo.flatMap((s) => s.actions.map((a) => a.id))),
  dp: new Set(reference.developmentPriorities.flatMap((g) => [g.id, ...(g.items ?? []).map((i) => i.id)])),
}

// Lösning -> SDO-åtgärder, för att härleda kopplingar
const solutionToActions = new Map()
for (const sdo of reference.sdo) {
  for (const a of sdo.actions) {
    for (const s of a.solutions) {
      const key = normSolution(s)
      if (!solutionToActions.has(key)) solutionToActions.set(key, [])
      solutionToActions.get(key).push(a.id)
    }
  }
}
function normSolution(s) {
  return String(s).toUpperCase().replace(/\s+/g, ' ').trim()
}

const errors = []
const err = (file, msg) => errors.push(`${file}: ${msg}`)

const ENUMS = {
  status: ['proposal', 'ongoing', 'completed'],
  orgRole: ['coordinator', 'partner', 'linked-third-party', 'subcontractor', 'other'],
  relation: ['predecessor', 'successor', 'related'],
  docType: ['final-report', 'deliverable', 'publication', 'presentation', 'factsheet', 'other'],
}

const isDate = (v) => v instanceof Date || /^\d{4}-\d{2}-\d{2}$/.test(String(v))
const toDate = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? null : String(v))
const hasText = (t) => t && typeof t === 'object' && (t.sv || t.en)

const projectDir = join(dataDir, 'projects')
const files = readdirSync(projectDir).filter((f) => f.endsWith('.yaml') && !f.startsWith('_'))

const projects = files.map((f) => {
  const p = load(join(projectDir, f)) ?? {}
  const file = `data/projects/${f}`

  if (p.id !== basename(f, '.yaml')) err(file, `id "${p.id}" måste vara samma som filnamnet`)
  if (!p.acronym) err(file, 'acronym saknas')
  if (!hasText(p.title)) err(file, 'title { sv/en } saknas')
  if (!hasText(p.summary)) err(file, 'summary { sv/en } saknas')
  if (!ENUMS.status.includes(p.status)) err(file, `status måste vara en av ${ENUMS.status.join(', ')}`)
  if (!p.period || !isDate(p.period.start)) err(file, 'period.start (ÅÅÅÅ-MM-DD) saknas')
  if (p.period?.end != null && !isDate(p.period.end)) err(file, 'period.end måste vara ÅÅÅÅ-MM-DD')

  for (const fu of p.funding ?? []) {
    if (!known.org.has(fu.funder)) err(file, `funding.funder "${fu.funder}" finns inte i organisations.yaml`)
  }
  if (!p.funding?.length) err(file, 'funding saknas')

  const orgs = p.organisations ?? []
  for (const o of orgs) {
    if (!known.org.has(o.org)) err(file, `organisation "${o.org}" finns inte i organisations.yaml`)
    if (!ENUMS.orgRole.includes(o.role)) err(file, `organisation ${o.org}: ogiltig roll "${o.role}"`)
  }
  if (!orgs.some((o) => o.org === 'lfv')) err(file, 'LFV saknas i organisations')

  if (!p.flagships?.length) err(file, 'minst ett flaggskepp krävs')
  for (const x of p.flagships ?? []) if (!known.flagship.has(x)) err(file, `okänt flaggskepp "${x}"`)
  for (const x of p.cp1 ?? []) if (!known.cp1.has(x)) err(file, `okänd CP1-funktion "${x}"`)
  for (const x of p.sdo_actions ?? []) if (!known.sdoAction.has(String(x))) err(file, `okänd SDO-åtgärd "${x}"`)
  for (const x of p.development_priorities ?? []) if (!known.dp.has(x)) err(file, `okänd utvecklingsprioritet "${x}"`)

  for (const r of p.related ?? []) {
    if (!ENUMS.relation.includes(r.type)) err(file, `related ${r.project}: ogiltig typ "${r.type}"`)
  }
  for (const d of p.documents ?? []) {
    if (!d.title || !d.url) err(file, 'varje dokument behöver title och url')
    if (d.type && !ENUMS.docType.includes(d.type)) err(file, `dokument "${d.title}": ogiltig typ "${d.type}"`)
  }

  // Härled SDO-åtgärder från lösningar + manuellt angivna
  const derived = new Set((p.sdo_actions ?? []).map(String))
  for (const s of p.sesar_solutions ?? []) {
    for (const a of solutionToActions.get(normSolution(s.id)) ?? []) derived.add(a)
  }
  const sdoActions = [...derived].sort((a, b) => a.localeCompare(b, 'sv', { numeric: true }))
  const sdos = [...new Set(sdoActions.map((a) => `SDO${a.split('.')[0]}`))]

  return {
    ...p,
    period: { start: toDate(p.period?.start), end: toDate(p.period?.end) },
    documents: (p.documents ?? []).map((d) => ({ ...d, date: toDate(d.date) })),
    last_verified: toDate(p.last_verified),
    derived: { sdo_actions: sdoActions, sdos },
    _file: file,
  }
})

// Relationer måste peka på befintliga projekt
const projectIds = new Set(projects.map((p) => p.id))
for (const p of projects) {
  for (const r of p.related ?? []) {
    if (!projectIds.has(r.project)) err(p._file, `related: projektet "${r.project}" finns inte`)
  }
}

if (errors.length) {
  console.error(`\n✗ ${errors.length} fel i projektdatan:\n  ` + errors.join('\n  ') + '\n')
  process.exit(1)
}

console.log(`✓ ${projects.length} projekt, ${reference.sdo.length} SDO:er, ${reference.organisations.length} organisationer`)

if (!checkOnly) {
  const outDir = join(root, 'src', 'generated')
  mkdirSync(outDir, { recursive: true })
  for (const p of projects) delete p._file
  projects.sort((a, b) => (b.period.start ?? '').localeCompare(a.period.start ?? ''))
  writeFileSync(join(outDir, 'data.json'), JSON.stringify({ reference, projects }, null, 2))
}
