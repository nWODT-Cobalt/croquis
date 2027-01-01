import { config } from './config.js'

const { inks, brushes } = config

export const drawingTools = (accent = inks.accent) => [
  { label: 'naturalMarker', kind: 'marker', color: inks.natural, ...brushes.marker },
  { label: 'accentMarker', kind: 'marker', accent: true, color: accent, ...brushes.marker },
  { label: 'naturalPen', kind: 'pen', color: inks.natural, ...brushes.pen },
  { label: 'accentPen', kind: 'pen', accent: true, color: accent, ...brushes.pen },
  { label: 'eraser', kind: 'eraser', ...brushes.eraser }
]

export function icon({ color, kind }) {
  if (kind === 'eraser') return '<span class="tool-icon eraser-icon" aria-hidden="true"></span>'
  return `<span class="tool-icon ${kind}-icon" style="--ink:${color}" aria-hidden="true"></span>`
}
