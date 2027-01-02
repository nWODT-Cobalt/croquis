import { config } from './config.js'

// Lucide icons. See ../icons/LICENSE.lucide.txt.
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
  save: '<path d="M20 6 9 17l-5-5"/>',
  locate: `
    <line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/>
    <line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/>
    <circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>
  `,
  share: `
    <path d="M12 13V3"/><path d="m16 7-4-4-4 4"/>
    <path d="M6.33 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-1.33"/>
  `,
  guide: `
    <path d="M12 5v16"/><path d="M16 13h2"/><path d="M16 9h2"/>
    <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>
    <path d="M6 13h2"/><path d="M6 9h2"/>
  `,
  build: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>',
  hand: `
    <path d="M18 11V7a2 2 0 0 0-4 0"/><path d="M14 10V5a2 2 0 0 0-4 0v2"/>
    <path d="M10 10.5V7a2 2 0 0 0-4 0v9"/>
    <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L6 14"/>
  `
}

export function lucideIcon(name) {
  const { color, strokeWidth } = config.icons[name]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
    fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
}
