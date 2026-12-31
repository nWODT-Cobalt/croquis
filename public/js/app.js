import { createDrawing } from './canvas.js'
import { bindGestures } from './gestures.js'
import { createToolbar } from './toolbar.js'
import { config } from './config.js'

const { penOutlineColor, carouselDividerColor, clearDotColor, glassOpacity, settingsGlassOpacity } = config.toolbar
document.documentElement.style.setProperty('--pen-outline', penOutlineColor)
document.documentElement.style.setProperty('--carousel-divider', carouselDividerColor)
document.documentElement.style.setProperty('--clear-dot', clearDotColor)
document.documentElement.style.setProperty('--toolbar-glass-opacity', glassOpacity)
document.documentElement.style.setProperty('--settings-glass-opacity', settingsGlassOpacity)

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
  keepPreviewDrawing, previewState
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
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
