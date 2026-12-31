const marker = { width: 18, opacity: 0.9 }

export const tools = [
  { name: 'Natural marker', color: '#232323', ...marker },
  { name: 'Accent marker', color: '#0117E6', ...marker },
  { name: 'Natural pen', color: '#232323', width: 2 },
  { name: 'Accent pen', color: '#0117E6', width: 2 },
  { name: 'Eraser', width: 26 }
]

export function icon({ color, opacity }) {
  if (!color) return '<span class="tool-icon eraser-icon" aria-hidden="true"></span>'
  const kind = opacity ? 'marker' : 'pen'
  return `<span class="tool-icon ${kind}-icon" style="--ink:${color}" aria-hidden="true"></span>`
}
