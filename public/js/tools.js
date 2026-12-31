import { config } from './config.js'

const { inks, brushes } = config

export const tools = [
  { name: 'Natural marker', kind: 'marker', color: inks.natural, ...brushes.marker },
  { name: 'Accent marker', kind: 'marker', color: inks.accent, ...brushes.marker },
  { name: 'Natural pen', kind: 'pen', color: inks.natural, ...brushes.pen },
  { name: 'Accent pen', kind: 'pen', color: inks.accent, ...brushes.pen },
  { name: 'Eraser', kind: 'eraser', ...brushes.eraser }
]

export function icon({ color, kind }) {
  if (kind === 'eraser') return '<span class="tool-icon eraser-icon" aria-hidden="true"></span>'
  return `<span class="tool-icon ${kind}-icon" style="--ink:${color}" aria-hidden="true"></span>`
}
