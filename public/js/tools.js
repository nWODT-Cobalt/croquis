export const tools = [
  { name: 'Natural marker', color: '#232323', width: 6 },
  { name: 'Accent marker', color: '#0117E6', width: 6 },
  { name: 'Natural pen', color: '#232323', width: 2 },
  { name: 'Accent pen', color: '#0117E6', width: 2 },
  { name: 'Eraser', width: 26 }
]

export function icon({ color, width }, id) {
  const tip = width === 6
    ? '<path d="M10 13V7l10-6v12Z"/><path fill="#515257" d="M8 17v-6h14v6Z"/>'
    : '<path d="M14 6V1h2v5Z"/><path fill="#535459" d="M9 21 13 5h4l4 16Z"/>'
  return `<svg width="30" height="39" viewBox="0 0 30 39" preserveAspectRatio="xMidYMin slice" fill="${color || '#f69f96'}">
    <linearGradient id="${id}"><stop stop-color="#c1c3c7"/><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#b8bac0"/></linearGradient>
    ${color ? tip : '<rect x="4" y="3" rx="5" width="22" height="24"/>'}
    <rect x="4" y="16" width="22" height="42" rx="4" fill="url(#${id})" stroke="#a3a5ab"/>
    <path d="M4 21h22v5H4Z"/>
  </svg>`
}
