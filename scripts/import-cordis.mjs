// Hämtar alla CORDIS-projekt där Luftfartsverket är deltagare.
//  - skriver fakta till data/cordis/<grant-id>.json (skrivs över vid varje körning)
//  - skapar ett utkast data/projects/<id>.yaml för projekt som inte redan finns (befintliga rörs inte)
// Kör: npm run import:cordis

import { writeFileSync, readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse, stringify } from 'yaml'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cordisDir = join(root, 'data', 'cordis')
const projectDir = join(root, 'data', 'projects')
mkdirSync(cordisDir, { recursive: true })

const LFV_ORG_ID = '942346077' // CORDIS-id för LUFTFARTSVERKET
const UA = { 'User-Agent': 'rnd-project-importer (github.com/kitpaddle/rnd-project)' }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getJson(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: UA })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (e) {
      if (i >= tries) throw new Error(`${url}: ${e.message}`)
      await sleep(2000 * i)
    }
  }
}

async function searchLfvProjects() {
  const q = encodeURIComponent("contenttype='project' AND 'LUFTFARTSVERKET'")
  const ids = []
  for (let p = 1; ; p++) {
    const { content } = await getJson(`https://cordis.europa.eu/search?q=${q}&format=json&p=${p}&num=10`)
    ids.push(...content.hits.map((h) => h.source.id))
    if (!content.header.hasNext) break
  }
  return ids
}

// Läsbar programbeteckning utifrån utlysningen
function programmeLabel(call, topicId = '') {
  if (/SESAR-ER4/.test(topicId)) return 'SESAR 2020 Exploratory Research (ER4)'
  if (/SESAR-VLD2/.test(topicId)) return 'SESAR 2020 Very Large Demonstrators (VLD2)'
  if (!call && topicId.startsWith('H2020')) return 'Horizon 2020'
  const known = {
    'H2020-SESAR-2015-2': 'SESAR 2020 Wave 1',
    'H2020-SESAR-2019-1': 'SESAR 2020 Wave 2',
    'H2020-SESAR-2020-2': 'SESAR 2020 Wave 3',
  }
  if (known[call]) return known[call]
  let m = call.match(/^HORIZON-SESAR-(\d{4})-DES-(IR|ER|VLD)/)
  if (m) return `SESAR 3 – ${{ IR: 'Industrial Research', ER: 'Exploratory Research', VLD: 'Very Large Demonstrator' }[m[2]]} (${m[1]})`
  m = call.match(/^HORIZON-SESAR-(\d{4})/)
  if (m) return `SESAR 3 (${m[1]})`
  m = call.match(/^H2020-SESAR-(\d{4})/)
  if (m) return `SESAR 2020 (${m[1]})`
  if (call.startsWith('H2020')) return 'Horizon 2020'
  if (call.startsWith('HORIZON')) return 'Horizon Europe'
  return call
}

const num = (v) => (v == null || v === '' ? null : Math.round(Number(v)))
const ROLE = { coordinator: 'coordinator', participant: 'partner', thirdParty: 'linked-third-party' }

function trim(d) {
  const A = d.relations?.associations ?? []
  const orgs = A.filter((a) => a.contenttype === 'organization')
  const call = A.find((a) => a.contenttype === 'call')?.title ?? ''
  const topic = A.find((a) => a.contenttype === 'programme' && a.attributes?.type === 'relatedTopic')
  const participants = orgs.map((o) => ({
    cordis_id: o.id,
    name: o.legalName,
    short: o.shortName || null,
    country: o.address?.country || null,
    role: ROLE[o.attributes?.type] ?? 'other',
    ec_contribution: num(o.attributes?.ecContribution),
  }))
  const lfv = participants.filter((p) => p.cordis_id === LFV_ORG_ID)
  const results = A.filter((a) => a.contenttype === 'result')
  const deliverables = results
    .filter((r) => r.id?.includes('_DELIV'))
    .map((r) => ({
      title: r.title,
      description: r.description || null,
      url: r.relations?.associations?.find((x) => x.physUrl)?.physUrl?.replace('//www.ec.europa.eu', '//ec.europa.eu') ?? null,
      date: r.contentUpdateDate?.slice(0, 10) ?? null,
    }))
    .filter((r) => r.url)
  const periodicReports = results
    .filter((r) => r.id?.endsWith('_PS') || r.id?.endsWith('_PSHORIZON'))
    .map((r) => ({ title: r.title, url: `https://cordis.europa.eu/project/id/${d.id}/reporting` }))
  return {
    grant_id: d.id,
    acronym: d.acronym,
    title: d.title,
    teaser: d.teaser,
    objective: d.objective,
    start: d.startDate?.slice(0, 10),
    end: d.endDate?.slice(0, 10),
    status: d.status,
    total_cost: num(d.totalCost),
    ec_max_contribution: num(d.ecMaxContribution),
    call,
    topic: topic ? { id: topic.id, title: topic.title } : null,
    programme: programmeLabel(call, topic?.id),
    funder: /SESAR/.test(call) ? 'sesar-ju' : 'european-commission',
    url: `https://cordis.europa.eu/project/id/${d.id}`,
    doi: d.identifiers?.grantDoi ?? null,
    lfv: {
      role: lfv.find((p) => p.role === 'coordinator') ? 'coordinator' : lfv[0]?.role ?? null,
      ec_contribution: lfv.reduce((s, p) => s + (p.ec_contribution ?? 0), 0),
    },
    participants,
    deliverables,
    periodic_reports: periodicReports,
    fetched: new Date().toISOString().slice(0, 10),
  }
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Projekt som redan finns, per grant_id
const existing = new Map()
for (const f of readdirSync(projectDir).filter((f) => f.endsWith('.yaml') && !f.startsWith('_'))) {
  const p = parse(readFileSync(join(projectDir, f), 'utf8'))
  for (const fu of p?.funding ?? []) if (fu.grant_id) existing.set(String(fu.grant_id), p.id)
}

const ids = await searchLfvProjects()
console.log(`Hittade ${ids.length} projekt i CORDIS`)
let created = 0
const skipped = []
for (const id of ids) {
  const raw = await getJson(`https://cordis.europa.eu/project/id/${id}?format=json`)
  const c = trim(raw)
  await sleep(300)
  if (!c.lfv.role) {
    skipped.push(`${c.acronym} (${id}) – LFV inte deltagare`)
    continue
  }
  writeFileSync(join(cordisDir, `${id}.json`), JSON.stringify(c, null, 2) + '\n')

  if (existing.has(id)) continue
  let pid = slug(c.acronym)
  if (existsSync(join(projectDir, `${pid}.yaml`))) pid = `${pid}-${id}`
  const today = new Date().toISOString().slice(0, 10)
  const draft = {
    id: pid,
    draft: true,
    acronym: c.acronym,
    title: { en: c.title },
    status: c.start > today ? 'proposal' : c.end < today ? 'completed' : 'ongoing',
    period: { start: c.start, end: c.end },
    funding: [{ funder: c.funder, programme: c.programme, grant_id: id }],
    description: { short: { en: c.teaser }, long: { en: c.objective } },
    summary: { short: { en: c.teaser } },
    flagships: [],
    sources: [c.url],
  }
  writeFileSync(join(projectDir, `${pid}.yaml`), `# Utkast skapat från CORDIS ${today}. Fakta (budget, partners, dokument) hämtas från data/cordis/${id}.json.\n` + stringify(draft, { lineWidth: 100 }))
  existing.set(id, pid)
  created++
}
console.log(`✓ ${ids.length - skipped.length} projekt i cache, ${created} nya utkast`)
for (const s of skipped) console.log(`  – hoppade över ${s}`)
