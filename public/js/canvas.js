const midpoint = (a,b) => ({ x: (a.x+b.x)/2, y: (a.y+b.y)/2 })

export function createDrawing(canvas, onHistoryChange, { keepPreviewDrawing, previewState } = {}) {
  const ctx = canvas.getContext('2d')
  // Composite the marker preview once, even where its segments overlap.
  const preview = document.createElement('canvas')
  preview.className = 'marker-preview'
  preview.setAttribute('aria-hidden', 'true')
  preview.hidden = true
  canvas.after(preview)
  const previewCtx = preview.getContext('2d')
  const edits = previewState?.edits.map(({ brush, commands }) => ({
    brush, commands, path: new Path2D(commands.join(' '))
  })) ?? []
  let { x = 0, y = 0, zoom = 1 } = previewState ?? {}
  let ratio = 1
  let stroke
  let visibleEdits

  function paint({path, brush}, target = ctx) {
    target.globalAlpha = target === previewCtx ? 1 : brush.opacity ?? 1
    target.globalCompositeOperation = brush.color ? 'source-over' : 'destination-out'
    target.strokeStyle = brush.color || 'black'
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

  new ResizeObserver(() => {
    ratio = devicePixelRatio
    preview.width = canvas.width = Math.round(canvas.clientWidth * ratio)
    preview.height = canvas.height = Math.round(canvas.clientHeight * ratio)
    redraw()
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
    stroke = { path, last: p, end: p, brush: tool, target }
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
    stroke.last = p
    stroke.end = end
    paint({ path: segment, brush }, stroke.target)
  }

  function end(p) {
    if (!stroke) return
    if (p) {
      extend(p, true)
      edits.push(stroke)
    }
    stroke = null
    preview.hidden = true
    redraw()
  }

  function setView(center, origin, scale) {
    zoom = Math.max(.4, Math.min(6, scale))
    x = center.x - origin.x * zoom
    y = center.y - origin.y * zoom
    redraw()
  }

  const world = p => ({ x: (p.x - x) / zoom, y: (p.y - y) / zoom })

  function previewHistory(count) {
    if (count === visibleEdits) return
    visibleEdits = count
    redraw()
  }

  function commitHistory(count) {
    edits.length = count
    visibleEdits = undefined
    redraw()
  }

  function snapshot() {
    return { x, y, zoom, edits: edits.map(({ brush, commands }) => ({ brush, commands })) }
  }

  return { begin, extend, end, previewHistory, commitHistory, setView, world, snapshot, get zoom() { return zoom } }
}
