import { createDrawing } from './canvas.js'
import { bindGestures } from './gestures.js'
import { createToolbar } from './toolbar.js'
import { config } from './config.js'
import { setupInstallBanner } from './install.js'
import { setupSettings } from './settings.js'
import { translatePage, updateLanguage } from './i18n.js'

updateLanguage()
const root = document.documentElement
const { penOutlineColor, carouselDividerColor, clearDotColor } = config.toolbar
root.style.setProperty('--pen-outline', penOutlineColor)
root.style.setProperty('--carousel-divider', carouselDividerColor)
root.style.setProperty('--clear-dot', clearDotColor)

const glass = config.glass
root.style.setProperty('--glass-filter', `blur(${glass.blurPx}px) saturate(${glass.saturationPercent}%)`)
root.style.setProperty('--glass-toolbar-tint', glass.toolbarTint)
root.style.setProperty('--glass-settings-tint', glass.settingsTint)
root.style.setProperty('--glass-rim', glass.rimColor)
root.style.setProperty('--glass-shadows', [
  glass.rimHighlight, glass.rimShade, glass.ambientShadow, glass.contactShadow
].join(', '))
root.classList.toggle('glass-enabled', glass.enabled)

const canvas = document.querySelector('canvas')
const keepPreviewDrawing = ['localhost', '127.0.0.1'].includes(location.hostname) && location.hash === '#preview'
const previewKey = 'croquis-preview-drawing-v1'
let previewState = null
if (keepPreviewDrawing) {
  try {
    previewState = JSON.parse(sessionStorage.getItem(previewKey))
  } catch {
    // A preview can still run when browser storage is unavailable.
  }
}

const drawing = createDrawing(canvas, length => toolbar.setHistoryLength(length), {
  keepPreviewDrawing, previewState,
  onLocateChange: available => toolbar.setLocateAvailable(available)
})
const toolbar = createToolbar(drawing, () => drawingActive())
const drawingActive = bindGestures(canvas, drawing, toolbar)

if (keepPreviewDrawing) {
  window.addEventListener('pagehide', () => {
    try {
      sessionStorage.setItem(previewKey, JSON.stringify(drawing.snapshot()))
    } catch {
      // Storage can be disabled or full.
    }
  })
}

document.oncontextmenu = e => e.preventDefault()
setupSettings(canvas, color => {
  toolbar.setAccent(color)
  drawing.setAccent(color)
})
setupInstallBanner()
translatePage()
window.addEventListener('languagechange', () => {
  if (!updateLanguage()) return
  translatePage()
  toolbar.translate()
})
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
