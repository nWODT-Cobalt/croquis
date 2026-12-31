import { createDrawing } from './canvas.js'
import { bindGestures } from './gestures.js'
import { createToolbar } from './toolbar.js'

const canvas = document.querySelector('canvas')
const drawing = createDrawing(canvas, enabled => toolbar.setUndoEnabled(enabled))
const toolbar = createToolbar(drawing.edit, () => drawingActive())
const drawingActive = bindGestures(canvas, drawing, toolbar)

document.oncontextmenu = e => e.preventDefault()
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
