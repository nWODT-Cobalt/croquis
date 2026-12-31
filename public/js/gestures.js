const point = e => ({ x: e.clientX, y: e.clientY })
const distance = (a,b) => Math.hypot(a.x - b.x, a.y - b.y)
const midpoint = (a,b) => ({ x: (a.x+b.x)/2, y: (a.y+b.y)/2 })

export function bindGestures(canvas, drawing, toolbar) {
  const fingers = new Map()
  let gesture
  const position = e => drawing.world(point(e))

  function pinch() {
    const [a,b] = fingers.values()
    return { center: midpoint(a,b), span: Math.max(1,distance(a,b)) }
  }
  function anchor() {
    const { center, span } = pinch()
    gesture = { origin: drawing.world(center), scale: drawing.zoom/span }
  }
  canvas.onpointerdown = e => {
    if (e.button !== 0 || toolbar.busy()) return
    if (toolbar.dismissPalette()) return
    drawing.cancelLocate()
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, point(e))
    if (fingers.size >= 2) {
      drawing.end()
      anchor()
    } else if (!gesture) {
      drawing.begin(position(e), toolbar.selected())
    }
  }
  canvas.onpointermove = e => {
    if (!fingers.has(e.pointerId)) return
    fingers.set(e.pointerId, point(e))
    if (fingers.size >= 2) {
      const { center, span } = pinch()
      drawing.setView(center, gesture.origin, span * gesture.scale)
    } else if (!gesture) {
      const samples = e.getCoalescedEvents?.()
      for (const sample of samples?.length ? samples : [e]) drawing.extend(position(sample))
    }
  }
  function endPointer(e) {
    if (!fingers.delete(e.pointerId)) return
    if (!gesture) drawing.end(e.type === 'pointerup' ? position(e) : null)
    if (fingers.size >= 2) anchor()
    if (!fingers.size && gesture) {
      gesture = null
      drawing.checkLocation()
    }
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = endPointer

  return () => fingers.size > 0
}
