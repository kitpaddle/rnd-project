import { reactive } from 'vue'
import { programmeColor } from './data.js'

/**
 * Colour "lens" shared by all views. With no flagship selected, marks are coloured by
 * programme generation (an objective fact). Selecting flagships lights up every project
 * that touches them – a project with several flagships lights up for each of them;
 * there is no "main" flagship.
 */
export const lens = reactive({ flagships: [] })

export const toggleLens = (id) => {
  const i = lens.flagships.indexOf(id)
  i >= 0 ? lens.flagships.splice(i, 1) : lens.flagships.push(id)
}
export const clearLens = () => lens.flagships.splice(0)

/** First selected flagship that the project has, or null. */
export const lensMatch = (p) => lens.flagships.find((f) => p.flagships.includes(f)) ?? null

/**
 * Highlight colour for a selected topic: shades of one hue (violet) that no programme uses,
 * by selection order. Shades beyond the third are not reliably distinguishable, so later
 * topics share the lightest shade.
 */
export const LENS_SHADES = 3
export const lensColor = (id) => {
  const i = lens.flagships.indexOf(id)
  return i < 0 ? null : `var(--lens-${Math.min(i, LENS_SHADES - 1) + 1})`
}

export function markColor(p) {
  if (!lens.flagships.length) return programmeColor(p.group)
  const m = lensMatch(p)
  return m ? lensColor(m) : 'var(--off)'
}
export const isDimmed = (p) => lens.flagships.length > 0 && !lensMatch(p)
