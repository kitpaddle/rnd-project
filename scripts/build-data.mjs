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
  themes: ref('themes'),
  sdo: ref('sdo'),
  eoc: ref('eoc'),
  cp1: ref('cp1'),
  cp2: ref('cp2'),
  developmentPriorities: ref('development-priorities'),
  organisations: ref('organisations'),
}

const ids = (list) => new Set(list.map((x) => x.id))
const known = {
  flagship: ids(reference.flagships),
  theme: ids(reference.themes),
  eoc: ids(reference.eoc),
  cp1: ids(reference.cp1),
  cp1Sub: new Set(reference.cp1.flatMap((f) => (f.sub ?? []).map((x) => String(x.id)))),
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
const hints = []
const err = (file, msg) => errors.push(`${file}: ${msg}`)

const ENUMS = {
  status: ['proposal', 'ongoing', 'completed'],
  orgRole: ['coordinator', 'partner', 'linked-third-party', 'subcontractor', 'other'],
  docType: ['final-report', 'deliverable', 'publication', 'presentation', 'factsheet', 'other'],
}

const isDate = (v) => v instanceof Date || /^\d{4}-\d{2}-\d{2}$/.test(String(v))
const toDate = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? null : String(v))
const hasText = (t) => t && typeof t === 'object' && (t.sv || t.en)

// CORDIS-cache (skapas av scripts/import-cordis.mjs)
const cordisDir = join(dataDir, 'cordis')
const cordis = new Map()
try {
  for (const f of readdirSync(cordisDir).filter((f) => f.endsWith('.json'))) {
    const c = JSON.parse(readFileSync(join(cordisDir, f), 'utf8'))
    cordis.set(String(c.grant_id), c)
  }
} catch { /* ingen cache än */ }

const projectDir = join(dataDir, 'projects')
const files = readdirSync(projectDir).filter((f) => f.endsWith('.yaml') && !f.startsWith('_'))

const projects = files.map((f) => {
  const p = load(join(projectDir, f)) ?? {}
  const file = `data/projects/${f}`

  if (p.id !== basename(f, '.yaml')) err(file, `id "${p.id}" måste vara samma som filnamnet`)
  if (!p.acronym) err(file, 'acronym saknas')
  if (!hasText(p.title)) err(file, 'title { en } saknas')
  // Texter: description/summary med short + long
  for (const f of ['description', 'summary']) {
    if (!hasText(p[f]?.short)) err(file, `${f}.short { en } saknas`)
    if (!p.draft && !hasText(p[f]?.long)) err(file, `${f}.long { en } saknas`)
  }
  if (!p.draft) {
    if (!hasText(p.lfv_role)) err(file, 'lfv_role { en } saknas')
    const t = p.trl
    if (t?.na) { if (!hasText(t.note)) err(file, 'trl { na: true } kräver note { en } som förklarar varför') }
    else if (!t || !Number.isInteger(t.start) || !Number.isInteger(t.end) || t.start < 1 || t.end > 9 || t.start > t.end)
      err(file, 'trl { start, end } (heltal 1–9, start ≤ end) saknas eller är ogiltigt')
    const c = p.conclusions
    if (p.status === 'completed') {
      if (!c) err(file, 'conclusions krävs för avslutade projekt')
      else if (c.pending) { if (!hasText(c.pending_reason)) err(file, 'conclusions.pending för avslutat projekt kräver pending_reason { en }') }
      else {
        if (!hasText(c.overall)) err(file, 'conclusions.overall saknas')
        for (const k of ['worked', 'did_not_work']) {
          if (!c[k]?.length) err(file, `conclusions.${k} behöver minst en punkt`)
          for (const x of c[k] ?? []) if (!hasText(x.point) || !hasText(x.why)) err(file, `conclusions.${k}: varje punkt behöver point och why`)
        }
      }
    } else if (!c) err(file, 'conclusions saknas – ange pending: true för pågående projekt')
  }
  if (!ENUMS.status.includes(p.status)) err(file, `status måste vara en av ${ENUMS.status.join(', ')}`)
  if (!p.period || !isDate(p.period.start)) err(file, 'period.start (ÅÅÅÅ-MM-DD) saknas')
  if (p.period?.end != null && !isDate(p.period.end)) err(file, 'period.end måste vara ÅÅÅÅ-MM-DD')

  for (const fu of p.funding ?? []) {
    if (!known.org.has(fu.funder)) err(file, `funding.funder "${fu.funder}" finns inte i organisations.yaml`)
  }
  if (!p.funding?.length) err(file, 'funding saknas')

  // CORDIS-fakta för EU-projekt (via grant_id)
  const cordisFacts = (p.funding ?? []).map((fu) => fu.grant_id && cordis.get(String(fu.grant_id))).filter(Boolean)
  for (const fu of p.funding ?? []) {
    if ((fu.funder === 'sesar-ju' || fu.funder === 'european-commission') && fu.grant_id && !cordis.has(String(fu.grant_id)))
      hints.push(`${file}: grant_id ${fu.grant_id} saknas i data/cordis – kör npm run import:cordis`)
  }

  // Organisationer: handskrivna (organisations) + deltagare från CORDIS
  const orgs = p.organisations ?? []
  for (const o of orgs) {
    if (!known.org.has(o.org)) err(file, `organisation "${o.org}" finns inte i organisations.yaml`)
    if (!ENUMS.orgRole.includes(o.role)) err(file, `organisation ${o.org}: ogiltig roll "${o.role}"`)
  }
  const lfvInCordis = cordisFacts.some((c) => c.lfv?.role)
  if (!lfvInCordis && !orgs.some((o) => o.org === 'lfv')) err(file, 'LFV saknas i organisations')

  if (!p.draft && !p.flagships?.length) err(file, 'minst ett flaggskepp krävs (eller draft: true)')
  if (!p.draft && !p.theme) err(file, 'theme krävs (se reference/themes.yaml)')
  if (p.theme && !known.theme.has(p.theme)) err(file, `okänt tema "${p.theme}"`)
  for (const x of p.flagships ?? []) if (!known.flagship.has(x)) err(file, `okänt flaggskepp "${x}"`)
  for (const x of p.cp1 ?? []) {
    // { sub: '1.1.1', kind: matured | demonstrated | beyond, rationale: { en, sv } }
    if (typeof x !== 'object' || !known.cp1Sub.has(String(x.sub))) err(file, `cp1: okänd CP1-delfunktion "${x?.sub ?? x}"`)
    else {
      if (!['matured', 'demonstrated', 'beyond'].includes(x.kind)) err(file, `cp1 ${x.sub}: kind måste vara matured, demonstrated eller beyond`)
      if (!hasText(x.rationale)) err(file, `cp1 ${x.sub}: rationale { en } krävs`)
    }
  }
  for (const a of p.sdo_assessed ?? []) {
    if (!known.sdoAction.has(String(a.action))) err(file, `sdo_assessed: okänd SDO-åtgärd "${a.action}"`)
    if (!hasText(a.rationale)) err(file, `sdo_assessed ${a.action}: rationale { en } krävs för bedömda kopplingar`)
  }
  for (const x of p.development_priorities ?? []) if (!known.dp.has(x)) err(file, `okänd utvecklingsprioritet "${x}"`)

  for (const b of p.builds_on ?? []) {
    if (!b.project && !b.external) err(file, 'builds_on: varje post behöver project (id) eller external (namn)')
    if (!hasText(b.how)) err(file, `builds_on ${b.project ?? b.external}: how { en } saknas`)
  }
  for (const r of p.related ?? []) if (!r.project) err(file, 'related: project (id) saknas')
  if (p.review && !['needs-review', 'reviewed'].includes(p.review.status)) err(file, 'review.status måste vara needs-review eller reviewed')
  for (const d of p.documents ?? []) {
    if (!d.title || !d.url) err(file, 'varje dokument behöver title och url')
    if (d.type && !ENUMS.docType.includes(d.type)) err(file, `dokument "${d.title}": ogiltig typ "${d.type}"`)
  }

  // SDO-kopplingar: officiella (via SESAR-lösning i SDO-tabellerna) + bedömda (sdo_assessed)
  const links = new Map()
  for (const s of p.sesar_solutions ?? []) {
    const actions = solutionToActions.get(normSolution(s.id))
    const assessedFor = (p.sdo_assessed ?? []).some((a) => a.solution && normSolution(a.solution) === normSolution(s.id))
    if (!actions && !assessedFor) hints.push(`${file}: lösning ${s.id} finns inte i SDO-tabellerna – överväg sdo_assessed`)
    for (const a of actions ?? []) {
      const l = links.get(a) ?? { action: a, basis: 'official', via: [] }
      l.via.push(s.id)
      links.set(a, l)
    }
  }
  for (const a of p.sdo_assessed ?? []) {
    const id = String(a.action)
    const note = { solution: a.solution ?? null, rationale: a.rationale }
    if (links.has(id)) {
      // Redan officiell: behåll bedömningen som tillägg om den gäller en annan lösning
      if (a.solution) links.get(id).assessed = [...(links.get(id).assessed ?? []), note]
      else hints.push(`${file}: SDO ${id} är redan en officiell koppling – ange solution om bedömningen gäller en annan lösning`)
    } else links.set(id, { action: id, basis: 'assessed', assessed: [note] })
  }
  const sdoLinks = [...links.values()].sort((a, b) => a.action.localeCompare(b.action, 'sv', { numeric: true }))
  const sdos = [...new Set(sdoLinks.map((l) => `SDO${l.action.split('.')[0]}`))]

  // CP2 (förslag): delfunktioner som genomför projektets SDO-åtgärder. Ärver grunden (officiell/bedömd).
  const cp2 = []
  for (const f of reference.cp2.functionalities ?? []) {
    for (const sub of f.sub) {
      const hit = sdoLinks.filter((l) => sub.sdo_actions.includes(l.action))
      if (hit.length) cp2.push({ id: sub.id, basis: hit.some((l) => l.basis === 'official') ? 'official' : 'assessed', via_sdo_actions: hit.map((l) => l.action) })
    }
  }

  return {
    ...p,
    period: { start: toDate(p.period?.start), end: toDate(p.period?.end) },
    documents: (p.documents ?? []).map((d) => ({ ...d, date: toDate(d.date) })),
    last_verified: toDate(p.last_verified),
    cordis: cordisFacts,
    derived: { sdo_links: sdoLinks, sdos, cp2, led_to: [] },
    _file: file,
  }
})

// Projektreferenser måste finnas; "ledde till" räknas fram som omvänd builds_on
const byId = new Map(projects.map((p) => [p.id, p]))
for (const p of projects) {
  for (const b of p.builds_on ?? []) {
    if (!b.project) continue
    const parent = byId.get(b.project)
    if (!parent) err(p._file, `builds_on: projektet "${b.project}" finns inte`)
    else parent.derived.led_to.push({ project: p.id, how: b.how })
  }
  for (const r of p.related ?? []) {
    if (r.project && !byId.has(r.project)) err(p._file, `related: projektet "${r.project}" finns inte`)
  }
}

// Arvsföljden får inte gå i cirkel
const state = new Map()
const visit = (id, path) => {
  if (state.get(id) === 'done') return
  if (state.get(id) === 'active') return err(byId.get(id)._file, `builds_on bildar en cirkel: ${[...path, id].join(' → ')}`)
  state.set(id, 'active')
  for (const b of byId.get(id)?.builds_on ?? []) if (byId.has(b.project)) visit(b.project, [...path, id])
  state.set(id, 'done')
}
for (const id of byId.keys()) visit(id, [])

if (errors.length) {
  console.error(`\n✗ ${errors.length} fel i projektdatan:\n  ` + errors.join('\n  ') + '\n')
  process.exit(1)
}

for (const h of hints) console.log(`  ℹ ${h}`)
const drafts = projects.filter((p) => p.draft).length
console.log(`✓ ${projects.length} projekt (${drafts} utkast), ${reference.sdo.length} SDO:er, ${reference.organisations.length} organisationer`)

if (!checkOnly) {
  const outDir = join(root, 'src', 'generated')
  mkdirSync(outDir, { recursive: true })
  for (const p of projects) delete p._file
  projects.sort((a, b) => (b.period.start ?? '').localeCompare(a.period.start ?? ''))
  writeFileSync(join(outDir, 'data.json'), JSON.stringify({ reference, projects }, null, 2))
}
