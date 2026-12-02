import { reactive } from 'vue'
import { themeColor } from './data.js'

/**
 * Colour "lens" shared by all views. Marks are coloured by theme (one per project).
 * Highlighting one or more themes greys out the projects in all other themes.
 */
export const lens = reactive({ themes: [] })

export const toggleLens = (id) => {
  const i = lens.themes.indexOf(id)
  i >= 0 ? lens.themes.splice(i, 1) : lens.themes.push(id)
}
export const clearLens = () => lens.themes.splice(0)

export const isDimmed = (p) => lens.themes.length > 0 && !lens.themes.includes(p.theme)
export const markColor = (p) => (isDimmed(p) ? 'var(--off)' : themeColor(p.theme))
