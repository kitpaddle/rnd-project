// Language: English is the default and the source language; Swedish is a translation.
// - t(x)  picks the current language from a data text object { en, sv } (falls back to English).
// - L(s)  translates a UI string, keyed by its English text (src/lib/sv.js); {name} placeholders are filled from params.
import { ref } from 'vue'
import sv from './sv.js'

let saved = null
try { saved = localStorage.getItem('lang') } catch { /* ignore */ }
export const locale = ref(saved === 'sv' ? 'sv' : 'en')
if (typeof document !== 'undefined') document.documentElement.lang = locale.value

export function setLocale(v) {
  locale.value = v
  document.documentElement.lang = v
  try { localStorage.setItem('lang', v) } catch { /* ignore */ }
}

export const t = (x) => (x ? (locale.value === 'sv' && x.sv) || x.en || x.sv || '' : '')

export function L(s, params) {
  let out = locale.value === 'sv' ? sv[s] ?? s : s
  if (params) out = out.replace(/\{(\w+)\}/g, (m, k) => (params[k] ?? m))
  return out
}
