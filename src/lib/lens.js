import { reactive } from 'vue'
import { flagshipColor, programmeColor } from './data.js'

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

export function markColor(p) {
  if (!lens.flagships.length) return programmeColor(p.group)
  const m = lensMatch(p)
  return m ? flagshipColor(m) : 'var(--off)'
}
export const isDimmed = (p) => lens.flagships.length > 0 && !lensMatch(p)
