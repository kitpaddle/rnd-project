import { marked } from 'marked'
import { locale, L } from './i18n.js'

marked.setOptions({ gfm: true, breaks: false })

/** Render trusted Markdown (our own YAML content) to HTML. */
export const md = (s) => (s ? marked.parse(s) : '')

/** Inline Markdown (no wrapping <p>). */
export const mdInline = (s) => (s ? marked.parseInline(s) : '')

export function money(n, { compact = true } = {}) {
  if (n == null || isNaN(n)) return '–'
  if (!compact) return '€' + Math.round(n).toLocaleString(locale.value === 'sv' ? 'sv-SE' : 'en-GB')
  if (n >= 999500) return '€' + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M'
  if (n >= 1e3) return '€' + Math.round(n / 1e3) + 'k'
  return '€' + Math.round(n)
}

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  sv: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'],
}
export const monthYear = (d) => (d ? `${MONTHS[locale.value][d.getMonth()]} ${d.getFullYear()}` : '–')
export const period = (p) => `${monthYear(p.start)} – ${monthYear(p.end)}`
export const years = (p) => {
  const a = p.start?.getFullYear(), b = p.end?.getFullYear()
  return a === b ? `${a}` : `${a}–${b}`
}

export const statusLabel = (s) => L({ completed: 'Completed', ongoing: 'Ongoing', proposal: 'Proposal' }[s] ?? s)

export const pct = (x) => (x == null ? '–' : (x < 0.01 ? '<1' : Math.round(x * 100)) + '%')
