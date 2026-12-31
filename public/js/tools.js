import { config } from './config.js'

const { inks, brushes } = config

export const drawingTools = (accent = inks.accent) => [
  { name: 'Natural marker', kind: 'marker', color: inks.natural, ...brushes.marker },
  { name: 'Accent marker', kind: 'marker', accent: true, color: accent, ...brushes.marker },
  { name: 'Natural pen', kind: 'pen', color: inks.natural, ...brushes.pen },
  { name: 'Accent pen', kind: 'pen', accent: true, color: accent, ...brushes.pen },
  { name: 'Eraser', kind: 'eraser', ...brushes.eraser }
]

export function icon({ color, kind }) {
  if (kind === 'eraser') return '<span class="tool-icon eraser-icon" aria-hidden="true"></span>'
  return `<span class="tool-icon ${kind}-icon" style="--ink:${color}" aria-hidden="true"></span>`
}
