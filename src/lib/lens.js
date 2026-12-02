import { reactive } from 'vue'
import { themeColor } from './data.js'

/**
 * Colour "lens" shared by all views. Marks are always coloured by theme (one per project).
 * Selecting topics (flagships) greys out every project that touches none of them; a project
 * with several flagships stays lit for each. Topics themselves get no colour, so the only
 * colour key on screen is the theme.
 */
export const lens = reactive({ flagships: [] })

export const toggleLens = (id) => {
  const i = lens.flagships.indexOf(id)
  i >= 0 ? lens.flagships.splice(i, 1) : lens.flagships.push(id)
}
export const clearLens = () => lens.flagships.splice(0)

export const lensMatch = (p) => lens.flagships.some((f) => p.flagships.includes(f))
export const isDimmed = (p) => lens.flagships.length > 0 && !lensMatch(p)
export const markColor = (p) => (isDimmed(p) ? 'var(--off)' : themeColor(p.theme))
