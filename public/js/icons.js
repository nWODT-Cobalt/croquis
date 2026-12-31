import { config } from './config.js'

// Lucide's cog, undo-2, x, and locate-fixed. See ../icons/LICENSE.lucide.txt.
const paths = {
  settings: `
    <path d="M11 10.27 7 3.34"/><path d="m11 13.73-4 6.93"/>
    <path d="M12 22v-2"/><path d="M12 2v2"/><path d="M14 12h8"/>
    <path d="m17 20.66-1-1.73"/><path d="m17 3.34-1 1.73"/><path d="M2 12h2"/>
    <path d="m20.66 17-1.73-1"/><path d="m20.66 7-1.73 1"/>
    <path d="m3.34 17 1.73-1"/><path d="m3.34 7 1.73 1"/>
    <circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="8"/>
  `,
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  locate: `
    <line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/>
    <line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/>
    <circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>
  `
}

export function lucideIcon(name) {
  const { color, strokeWidth } = config.icons[name]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
    fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
}
