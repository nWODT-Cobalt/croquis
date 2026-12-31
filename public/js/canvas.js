import { config } from './config.js'

const midpoint = (a,b) => ({ x: (a.x+b.x)/2, y: (a.y+b.y)/2 })

function includePoint(bounds, x, y, radius) {
  bounds.left = Math.min(bounds.left, x - radius)
  bounds.top = Math.min(bounds.top, y - radius)
  bounds.right = Math.max(bounds.right, x + radius)
  bounds.bottom = Math.max(bounds.bottom, y + radius)
}

function boundsFromCommands(commands, width) {
  const bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
  for (const command of commands) {
    const coordinates = command.split(' ').filter(part => !['M', 'L', 'Q'].includes(part)).map(Number)
    for (let i = 0; i < coordinates.length; i += 2) {
      includePoint(bounds, coordinates[i], coordinates[i + 1], width / 2)
    }
  }
  return bounds
}

function hasPixels({ data }) {
  for (let i = 3; i < data.length; i += 4) {
    if (data[i]) return true
  }
  return false
}

export function createDrawing(canvas, onHistoryChange, { keepPreviewDrawing, previewState, onLocateChange } = {}) {
  const ctx = canvas.getContext('2d')
  // Composite the marker preview once, even where its segments overlap.
  const preview = document.createElement('canvas')
  preview.className = 'marker-preview'
  preview.setAttribute('aria-hidden', 'true')
  preview.hidden = true
  canvas.after(preview)
  const previewCtx = preview.getContext('2d')
  const edits = previewState?.edits.map(({ brush, commands, bounds }) => ({
    // Older preview snapshots identify accent brushes by name.
    brush: { ...brush, accent: brush.accent ?? brush.name?.startsWith('Accent ') },
    commands, bounds: bounds ?? boundsFromCommands(commands, brush.width),
    path: new Path2D(commands.join(' '))
  })) ?? []
  let { x = 0, y = 0, zoom = 1 } = previewState ?? {}
  let minZoom = Math.min(0.4, zoom)
  let ratio = 1
  let accentColor = config.inks.accent
  let stroke
  let visibleEdits
  let inkBounds
  let overviewHasInk
  let locateFrame

  function paint({path, brush}, target = ctx) {
    target.globalAlpha = target === previewCtx ? 1 : brush.opacity ?? 1
    target.globalCompositeOperation = brush.color ? 'source-over' : 'destination-out'
    target.strokeStyle = brush.accent ? accentColor : brush.color || 'black'
    target.lineCap = target.lineJoin = 'round'
    target.lineWidth = brush.width
    target.stroke(path)
  }

  function clearSurface(target) {
    target.resetTransform()
    target.clearRect(0, 0, canvas.width, canvas.height)
    target.setTransform(ratio*zoom, 0, 0, ratio*zoom, ratio*x, ratio*y)
  }

  function redraw() {
    clearSurface(ctx)
    const count = visibleEdits ?? edits.length
    for (let i = 0; i < count; i++) paint(edits[i])
    if (stroke) {
      if (stroke.target === previewCtx) clearSurface(previewCtx)
      paint(stroke, stroke.target)
    }
    const spacing = 24 * zoom
    canvas.style.backgroundSize = spacing + 'px ' + spacing + 'px'
    canvas.style.backgroundPosition = x + 'px ' + y + 'px'
    onHistoryChange(edits.length)
  }

  function setAccent(color) {
    if (color === accentColor) return
    accentColor = color
    redraw()
  }

  new ResizeObserver(() => {
    cancelLocate()
    ratio = devicePixelRatio
    preview.width = canvas.width = Math.round(canvas.clientWidth * ratio)
    preview.height = canvas.height = Math.round(canvas.clientHeight * ratio)
    redraw()
    checkLocation()
  }).observe(canvas)


  function begin(p, tool) {
    const path = new Path2D()
    path.moveTo(p.x,p.y)
    path.lineTo(p.x+.001,p.y)
    const target = (tool.opacity ?? 1) < 1 ? previewCtx : ctx
    if (target === previewCtx) {
      clearSurface(previewCtx)
      preview.style.opacity = tool.opacity
      preview.hidden = false
    }
    const radius = tool.width / 2
    const bounds = { left: p.x - radius, top: p.y - radius, right: p.x + radius + .001, bottom: p.y + radius }
    stroke = { path, last: p, end: p, brush: tool, target, bounds }
    if (keepPreviewDrawing) {
      stroke.commands = [`M ${p.x} ${p.y} L ${p.x + .001} ${p.y}`]
    }
    paint(stroke, target)
  }

  function extend(p, finish = false) {
    const { last, path, brush } = stroke
    const end = finish ? p : midpoint(last,p)
    const segment = new Path2D()
    segment.moveTo(stroke.end.x, stroke.end.y)
    for (const line of [path, segment]) line.quadraticCurveTo(last.x,last.y,end.x,end.y)
    stroke.commands?.push(`Q ${last.x} ${last.y} ${end.x} ${end.y}`)
    includePoint(stroke.bounds, last.x, last.y, brush.width / 2)
    includePoint(stroke.bounds, end.x, end.y, brush.width / 2)
    stroke.last = p
    stroke.end = end
    paint({ path: segment, brush }, stroke.target)
  }

  function end(p) {
    if (!stroke) return
    if (p) {
      extend(p, true)
      edits.push(stroke)
      updateInkBounds()
    }
    stroke = null
    preview.hidden = true
    redraw()
    checkLocation()
  }

  function setView(center, origin, scale) {
    zoom = Math.max(minZoom, Math.min(6, scale))
    x = center.x - origin.x * zoom
    y = center.y - origin.y * zoom
    redraw()
  }

  const world = p => ({ x: (p.x - x) / zoom, y: (p.y - y) / zoom })

  function updateInkBounds() {
    inkBounds = undefined
    overviewHasInk = undefined
    for (const { brush, bounds } of edits) {
      if (!brush.color || brush.opacity === 0) continue
      inkBounds ??= { ...bounds }
      includePoint(inkBounds, bounds.left, bounds.top, 0)
      includePoint(inkBounds, bounds.right, bounds.bottom, 0)
    }
  }
  updateInkBounds()

  function drawingHasInk() {
    if (!edits.some(edit => !edit.brush.color)) return true
    if (overviewHasInk !== undefined) return overviewHasInk
    const { left, top, right, bottom } = inkBounds
    const scale = Math.min(1, 512 / Math.max(right - left, bottom - top))
    // Very distant or fine marks can disappear in a small overview. Keep Locate available.
    if (edits.some(({ brush }) => brush.color && brush.opacity !== 0 && brush.width * scale < 0.5)) return true
    const overview = document.createElement('canvas')
    overview.width = Math.max(1, Math.ceil((right - left) * scale))
    overview.height = Math.max(1, Math.ceil((bottom - top) * scale))
    const layer = overview.getContext('2d')
    layer.setTransform(scale, 0, 0, scale, -left * scale, -top * scale)
    for (const edit of edits) paint(edit, layer)
    overviewHasInk = hasPixels(layer.getImageData(0, 0, overview.width, overview.height))
    return overviewHasInk
  }

  function checkLocation() {
    if (!onLocateChange) return
    if (!inkBounds) return onLocateChange(false)
    const topLeft = world({ x: 0, y: 0 })
    const bottomRight = world({ x: canvas.clientWidth, y: canvas.clientHeight })
    const { left, top, right, bottom } = inkBounds
    if (left >= topLeft.x && top >= topLeft.y && right <= bottomRight.x && bottom <= bottomRight.y) {
      return onLocateChange(false)
    }
    // Only read the part of the canvas that could contain ink, and only once a gesture settles.
    const x0 = Math.max(0, Math.floor((left * zoom + x) * ratio))
    const y0 = Math.max(0, Math.floor((top * zoom + y) * ratio))
    const x1 = Math.min(canvas.width, Math.ceil((right * zoom + x) * ratio))
    const y1 = Math.min(canvas.height, Math.ceil((bottom * zoom + y) * ratio))
    const visible = x1 > x0 && y1 > y0 && hasPixels(ctx.getImageData(x0, y0, x1 - x0, y1 - y0))
    onLocateChange(!visible && drawingHasInk())
  }

  function cancelLocate() {
    if (locateFrame === undefined) return
    cancelAnimationFrame(locateFrame)
    locateFrame = undefined
  }

  function locate(toolbarTop) {
    if (!inkBounds) return
    cancelLocate()
    const { left, top, right, bottom } = inkBounds
    const margin = 24
    const width = canvas.clientWidth
    const height = Math.min(canvas.clientHeight, toolbarTop)
    const scale = Math.min(1,
      Math.max(1, width - margin * 2) / (right - left),
      Math.max(1, height - margin * 2) / (bottom - top))
    minZoom = Math.min(0.4, scale)
    const from = { x, y, zoom }
    const to = {
      x: width / 2 - (left + right) / 2 * scale,
      y: height / 2 - (top + bottom) / 2 * scale,
      zoom: scale
    }
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0 : Math.min(500, Math.max(0, config.canvas.locateDuration))
    if (!duration) {
      ({ x, y, zoom } = to)
      redraw()
      checkLocation()
      return
    }

    onLocateChange?.(false)
    const start = performance.now()
    function move(timestamp) {
      const progress = Math.min(1, Math.max(0, (timestamp - start) / duration))
      const eased = progress * progress * (3 - 2 * progress)
      x = from.x + (to.x - from.x) * eased
      y = from.y + (to.y - from.y) * eased
      zoom = from.zoom + (to.zoom - from.zoom) * eased
      redraw()
      if (progress < 1) locateFrame = requestAnimationFrame(move)
      else {
        locateFrame = undefined
        checkLocation()
      }
    }
    locateFrame = requestAnimationFrame(move)
  }

  function previewHistory(count) {
    if (count === visibleEdits) return
    visibleEdits = count
    redraw()
  }

  function commitHistory(count) {
    cancelLocate()
    edits.length = count
    visibleEdits = undefined
    updateInkBounds()
    redraw()
    checkLocation()
  }

  function snapshot() {
    return { x, y, zoom, edits: edits.map(({ brush, commands, bounds }) => ({ brush, commands, bounds })) }
  }

  return { begin, extend, end, previewHistory, commitHistory, setAccent, setView, world, snapshot, checkLocation, locate, cancelLocate, get zoom() { return zoom } }
}
