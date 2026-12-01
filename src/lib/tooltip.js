import { reactive } from 'vue'

/** Shared tooltip state; rendered once by <VizTooltip /> in App.vue. */
export const tooltip = reactive({ visible: false, x: 0, y: 0, title: '', lines: [], color: null })

export function showTooltip(event, title, lines = [], color = null) {
  tooltip.title = title
  tooltip.lines = lines
  tooltip.color = color
  moveTooltip(event)
  tooltip.visible = true
}

export function moveTooltip(event) {
  const pad = 14
  const w = 320, h = 120
  let x = event.clientX + pad
  let y = event.clientY + pad
  if (x + w > window.innerWidth) x = event.clientX - w - pad
  if (y + h > window.innerHeight) y = event.clientY - h - pad
  tooltip.x = Math.max(8, x)
  tooltip.y = Math.max(8, y)
}

export function hideTooltip() {
  tooltip.visible = false
}
