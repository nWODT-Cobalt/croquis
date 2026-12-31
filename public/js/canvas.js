const midpoint = (a,b) => ({ x: (a.x+b.x)/2, y: (a.y+b.y)/2 })

export function createDrawing(canvas, onHistoryChange) {
  const ctx = canvas.getContext('2d')
  const edits = []
  let x = 0, y = 0, zoom = 1, ratio = 1
  let stroke

  function paint({path, brush}) {
    ctx.globalCompositeOperation = brush.color ? 'source-over' : 'destination-out'
    ctx.strokeStyle = brush.color || 'black'
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.lineWidth = brush.width
    ctx.stroke(path)
  }

  function redraw() {
    ctx.resetTransform()
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(ratio*zoom, 0, 0, ratio*zoom, ratio*x, ratio*y)
    edits.forEach(paint)
    if (stroke) paint(stroke)
    const spacing = 24 * zoom
    canvas.style.backgroundSize = spacing + 'px ' + spacing + 'px'
    canvas.style.backgroundPosition = x + 'px ' + y + 'px'
    onHistoryChange(edits.length > 0)
  }

  new ResizeObserver(() => {
    ratio = devicePixelRatio
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    redraw()
  }).observe(canvas)


  function begin(p, tool) {
    const path = new Path2D()
    path.moveTo(p.x,p.y)
    path.lineTo(p.x+.001,p.y)
    stroke = { path, last: p, end: p, brush: tool }
    paint(stroke)
  }

  function extend(p, finish = false) {
    const { last, path, brush } = stroke
    const end = finish ? p : midpoint(last,p)
    const segment = new Path2D()
    segment.moveTo(stroke.end.x, stroke.end.y)
    for (const line of [path, segment]) line.quadraticCurveTo(last.x,last.y,end.x,end.y)
    stroke.last = p
    stroke.end = end
    paint({ path: segment, brush })
  }

  function end(p) {
    if (!stroke) return
    if (p) {
      extend(p, true)
      edits.push(stroke)
    }
    stroke = null
    redraw()
  }

  function setView(center, origin, scale) {
    zoom = Math.max(.4, Math.min(6, scale))
    x = center.x - origin.x * zoom
    y = center.y - origin.y * zoom
    redraw()
  }

  const world = p => ({ x: (p.x - x) / zoom, y: (p.y - y) / zoom })

  function edit(clear) {
    if (clear) edits.length = 0
    else edits.pop()
    redraw()
  }

  return { begin, extend, end, edit, setView, world, get zoom() { return zoom } }
}
