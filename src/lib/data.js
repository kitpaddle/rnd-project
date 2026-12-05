// Central data layer: everything the views need, derived once from
// src/generated/data.json (built from data/*.yaml by scripts/build-data.mjs).
import data from '../generated/data.json'

export const reference = data.reference
export const LFV_CORDIS_ID = '942346077'
export const TODAY = new Date('2026-12-01')

/** Pick display text from a { en, sv } object (English is primary for now). */
import { t, L } from './i18n.js'
export { t }

const indexBy = (arr, key = 'id') => Object.fromEntries(arr.map((x) => [x[key], x]))

// ---------- Reference data ----------
export const flagships = reference.flagships
export const flagshipById = indexBy(flagships)
export const themes = reference.themes ?? []
export const themeById = indexBy(themes)
export const flagshipColor = (id) => `var(--fl-${id})`

export const sdos = reference.sdo
export const sdoById = indexBy(sdos)
export const sdoActionById = {}
for (const s of sdos) for (const a of s.actions) sdoActionById[a.id] = { ...a, sdo: s }

export const cp1ById = indexBy(reference.cp1)
export const cp1Functionalities = reference.cp1
export const cp1SubById = {}
for (const f of reference.cp1) for (const x of f.sub ?? []) cp1SubById[x.id] = { ...x, af: f }
export const cp1Kinds = {
  matured: { glyph: '●', en: 'Matured', note: 'Research that matured the capability towards deployment' },
  demonstrated: { glyph: '▲', en: 'Demonstrated', note: 'Large-scale or live demonstration of the capability' },
  beyond: { glyph: '→', en: 'Goes beyond', note: 'Next step that builds on the CP1 capability' },
}
export const cp2Functionalities = reference.cp2.functionalities ?? []
export const cp2FunctionalityById = indexBy(cp2Functionalities)
export const cp2SubById = {}
for (const f of cp2Functionalities) for (const s of f.sub) cp2SubById[s.id] = { ...s, functionality: f }

export const devPriorityById = {}
for (const g of reference.developmentPriorities) {
  devPriorityById[g.id] = { id: g.id, text: g.name, flagships: g.flagships ?? [] }
  for (const i of g.items ?? []) devPriorityById[i.id] = { id: i.id, text: i.text, flagships: i.flagships ?? [], group: g }
}

// ---------- Programme groups (used for filters, bands and the TRL view) ----------
export const programmeGroups = [
  { id: 'w1', en: 'SESAR 2020 Wave 1', shortEn: 'Wave 1' },
  { id: 'w2', en: 'SESAR 2020 Wave 2', shortEn: 'Wave 2' },
  { id: 'w3', en: 'SESAR 2020 Wave 3 & VLD', shortEn: 'Wave 3 / VLD' },
  { id: 'er', en: 'SESAR 2020 Exploratory Research', shortEn: 'SESAR 2020 ER' },
  { id: 's3', en: 'SESAR 3', shortEn: 'SESAR 3' },
  { id: 'h', en: 'Horizon 2020 / Horizon Europe', shortEn: 'Horizon' },
  { id: 'trv', en: 'Trafikverket (national research)', shortEn: 'Trafikverket' },
].map((g) => ({ ...g, get label() { return L(g.en) }, get short() { return L(g.shortEn) } }))
export const programmeGroupById = indexBy(programmeGroups)
export const themeColor = (id) => `var(--th-${id})`
/** Flagships actually used by at least one project, in reference order. */
export const usedFlagships = () => flagships.filter((f) => projects.some((p) => p.flagships.includes(f.id)))

function programmeGroup(programme = '', funder = '') {
  if (funder === 'trafikverket') return 'trv'
  if (programme.startsWith('SESAR 3')) return 's3'
  if (programme.includes('Wave 1')) return 'w1'
  if (programme.includes('Wave 2')) return 'w2'
  if (programme.includes('Wave 3') || programme.includes('VLD')) return 'w3'
  if (programme.includes('Exploratory')) return 'er'
  return 'h'
}

// ---------- Organisation names ----------
// CORDIS gives legal names in capitals; show the names people actually use.
const ORG_NAMES = {
  'AUSTRO CONTROL OSTERREICHISCHE GESELLSCHAFT FUR ZIVILLUFTFAHRT MBH': 'Austro Control',
  'HRVATSKA KONTROLA ZRACNE PLOVIDBE DOO': 'Croatia Control',
  'STICHTING KONINKLIJK NEDERLANDS LUCHT - EN RUIMTEVAARTCENTRUM': 'NLR',
  'HUNGAROCONTROL MAGYAR LEGIFORGALMISZOLGALAT ZARTKORUEN MUKODO RESZVENYTARSASAG': 'HungaroControl',
  'TECHNO SKY SRL TECHNOLOGIES FOR AIR TRAFFIC MANAGEMENT': 'Techno Sky',
  'LETOVE PREVADZKOVE SLUZBY SLOVENSKEJ REPUBLIKY, STATNY PODNIK': 'LPS SR',
  'AKCINE BENDROVE ORO NAVIGACIJA': 'Oro Navigacija',
  'UDARAS EITLIOCHTA NA HEIREANN THE IRISH AVIATION AUTHORITY': 'IAA',
  'THE IRISH AIR NAVIGATION SERVICE': 'AirNav Ireland',
  'DARJAVNO PREDPRIYATIE RAKOVODSTVO NA VAZDUSHNOTO DVIJENIE TPP': 'BULATSA',
  'LEIDOS INNOVATIONS UK LTD': 'Leidos',
  'EUROCONTROL - EUROPEAN ORGANISATION FOR THE SAFETY OF AIR NAVIGATION': 'EUROCONTROL',
  'LINKOPINGS UNIVERSITET': 'Linköping University',
  'RIZENI LETOVEHO PROVOZU CESKE REPUBLIKY STATNI PODNIK': 'ANS CR',
  'NATS (EN ROUTE) PUBLIC LIMITED COMPANY': 'NATS',
  'AVINOR FLYSIKRING AS': 'Avinor Air Navigation',
  'THALES ITALIA SPA': 'Thales Italia',
  'SAAB AKTIEBOLAG': 'Saab',
  'THALES LAS FRANCE SAS': 'Thales LAS France',
  'ADMINISTRATIA ROMANA A SERVICIILOR DE TRAFIC AERIAN': 'ROMATSA',
  'NAVEGACAO AEREA DE PORTUGAL - NAV PORTUGAL EPE': 'NAV Portugal',
  'SKYGUIDE, SA SUISSE POUR LES SERVICES DE LA NAVIGATION AERIENNE CIVILS ET MILITAIRES': 'skyguide',
}
const ACRONYMS = new Set(['DLR', 'DSNA', 'ENAV', 'NATS', 'DFS', 'PANSA', 'CRIDA', 'ENAIRE', 'ANS', 'CR', 'IAA',
  'NLR', 'SINTEF', 'EUROCONTROL', 'LFV', 'ADP', 'MUAC', 'ENAC', 'ONERA', 'CIRA', 'SICTA', 'NAIS', 'HISRO', 'INECO', 'ISDEFE', 'AENA',
  'SME', 'IDS', 'PDTS', 'FMG', 'FZAG', 'BAS', 'ATM', 'ATC', 'UK', 'EU', 'AVS', 'SIX', 'GTS', 'LAS', 'MIS', 'NAV', 'ATN', 'COOPANS'])
const LEGAL = /\b(S\.?A\.?S?|S\.?R\.?L\.?|SPA|S\.P\.A\.|GMBH|MBH|AB|AS|AG|BV|NV|OY|LTD|LIMITED|EV|SRO|SL|SCPA|EPE|DOO|INC|PLC|SPOL|AKTIEBOLAG|SOCIETA PER\s+AZIONI)\b\.?/g

function titleCase(s) {
  return s.toLowerCase().split(/(\s+|-|\/|\(|\))/)
    .map((w) => (ACRONYMS.has(w.toUpperCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join('')
}
const clean = (s) => s.replace(LEGAL, '').replace(/[\s,-]+$/, '').replace(/\s{2,}/g, ' ').trim()

export function orgName(p) {
  const raw = p.name || ''
  if (ORG_NAMES[raw]) return ORG_NAMES[raw]
  let base = p.short && p.short.length <= 22 ? p.short : raw
  base = clean(base) || base
  if (base !== base.toUpperCase()) return base
  if (ACRONYMS.has(base) || (base.length <= 4 && !base.includes(' '))) return base
  return titleCase(base)
}

// ---------- Projects ----------
const orgRegistry = indexBy(reference.organisations ?? [])
export const orgLabel = (id) => orgRegistry[id]?.short || orgRegistry[id]?.name || id
export const projects = data.projects
  .map((p) => {
    const c = p.cordis?.[0] ?? null
    const participants = c?.participants ?? []
    const partners = participants.filter((o) => o.cordis_id !== LFV_CORDIS_ID)
    const coordinator = participants.find((o) => o.role === 'coordinator') ??
      (p.organisations ?? []).filter((o) => o.role === 'coordinator').map((o) => ({ name: orgRegistry[o.org]?.name, short: orgRegistry[o.org]?.short }))[0]
    const funding = p.funding?.[0] ?? {}
    const trv = (p.funding ?? []).find((f) => f.funder === 'trafikverket') ?? null
    // Partners from CORDIS, plus hand-written organisations (projects outside CORDIS, e.g. Trafikverket-funded)
    const known = new Set(partners.map((o) => o.cordis_id))
    for (const o of p.organisations ?? []) {
      const reg = orgRegistry[o.org]
      if (!reg || o.org === 'lfv' || ['trafikverket', 'sesar-ju', 'european-commission'].includes(o.org)) continue
      if (reg.cordis_id && known.has(reg.cordis_id)) continue
      partners.push({ cordis_id: reg.cordis_id ?? `org:${o.org}`, name: reg.name, short: reg.short, country: reg.country, role: o.role })
    }
    return {
      ...p,
      group: programmeGroup(funding.programme, funding.funder),
      trv,
      trvUrl: trv?.fudinfo_id ? `https://fudinfo.trafikverket.se/fudinfoexternwebb/pages/ProjektVisaNy.aspx?projektid=${trv.fudinfo_id}` : null,
      programme: funding.programme ?? '',
      start: p.period?.start ? new Date(p.period.start) : null,
      end: p.period?.end ? new Date(p.period.end) : null,
      lfvEc: c?.lfv?.ec_contribution ?? 0,
      totalCost: c?.total_cost || null,
      ecMax: c?.ec_max_contribution || null,
      lfvShare: c?.lfv?.ec_contribution && c?.ec_max_contribution ? c.lfv.ec_contribution / c.ec_max_contribution : null,
      externalPredecessors: (p.builds_on ?? []).filter((b) => b.external).map((b) => b.external),
      coordinator: coordinator ? orgName(coordinator) : null,
      partners,
      cordisUrl: c?.url ?? null,
      deliverables: c?.deliverables ?? [],
      // language-dependent: read at render time
      get titleText() { return t(p.title) },
      get summaryShort() { return t(p.summary?.short) || t(p.description?.short) },
    }
  })
  .sort((a, b) => (b.start ?? 0) - (a.start ?? 0))

export const projectById = indexBy(projects)

// ---------- Lineage ----------
export const lineageEdges = []
export const relatedEdges = []
for (const p of projects) {
  for (const b of p.builds_on ?? []) {
    if (b.project && projectById[b.project]) lineageEdges.push({ source: b.project, target: p.id, get how() { return t(b.how) } })
  }
  for (const r of p.related ?? []) {
    if (r.project && projectById[r.project]) relatedEdges.push({ source: p.id, target: r.project, get note() { return t(r.note) } })
  }
}

// ---------- Partners ----------
export const partnerIndex = (() => {
  const m = new Map()
  for (const p of projects) {
    for (const o of p.partners) {
      const key = o.cordis_id || o.name
      if (!m.has(key)) m.set(key, { key, name: orgName(o), fullName: o.name, country: o.country, projects: [] })
      const e = m.get(key)
      if (!e.projects.includes(p.id)) e.projects.push(p.id)
    }
  }
  return [...m.values()].sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name))
})()

// ---------- Headline stats ----------
export const stats = (() => {
  const years = projects.flatMap((p) => [p.start, p.end]).filter(Boolean).map((d) => d.getFullYear())
  const sdoSet = new Set(projects.flatMap((p) => p.derived?.sdos ?? []))
  return {
    count: projects.length,
    completed: projects.filter((p) => p.status === 'completed').length,
    ongoing: projects.filter((p) => p.status === 'ongoing').length,
    lfvEc: projects.reduce((s, p) => s + (p.lfvEc || 0), 0),
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
    sdosCovered: sdoSet.size,
    partners: partnerIndex.length,
  }
})()
