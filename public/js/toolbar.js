import { tools, icon } from './tools.js'
import { point, distance } from './gestures.js'

export function createToolbar(edit, drawingActive) {
  const current = document.querySelector('#current')
  const undo = document.querySelector('#undo')
  const palette = document.querySelector('#palette')
  const clearHint = document.querySelector('#clear')
  let tool = tools[0]
  let control

  function select(next) {
    tool = next
    current.innerHTML = icon(tool, 'barrel')
    current.ariaLabel = tool.name + ', choose tool'
    Array.from(palette.children).forEach((button, i) => button.ariaPressed = tools[i] === tool)
    showPalette(false)
  }
  function showPalette(open) {
    palette.hidden = !open
    current.ariaExpanded = open
  }
  tools.forEach((item, i) => {
    const button = document.createElement('button')
    button.ariaLabel = item.name
    button.innerHTML = icon(item, 'tool' + i)
    button.onclick = () => select(item)
    palette.append(button)
  })
  select(tool)

  function track(e) {
    if (control?.id !== e.pointerId) return
    const c = control
    if (distance(c.start,point(e)) > 9) {
      c.drag = true
      clearTimeout(c.timer)
    }
    const rise = c.start.y - e.clientY
    if (c.button === undo) {
      clearHint.hidden = rise < 64
    } else {
      if (rise > 10) showPalette(true)
      c.over = document.elementFromPoint(e.clientX,e.clientY)?.closest('#palette button')
      for (const b of palette.children) b.classList.toggle('over', b === c.over)
    }
  }
  for (const button of [current, undo]) {
    button.onpointerdown = e => {
      if (e.button !== 0 || control || drawingActive()) return
      button.setPointerCapture(e.pointerId)
      control = { id: e.pointerId, start: point(e), button }
      if (button === undo) {
        showPalette(false)
        control.timer = setTimeout(() => {
          control = null
          edit(true)
        }, 850)
      }
    }
    button.onpointermove = track
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = e => {
      if (control?.id !== e.pointerId) return
      const c = control
      clearTimeout(c.timer)
      if (e.type === 'pointerup') {
        track(e)
        if (button === undo) {
          if (!clearHint.hidden || !c.drag) edit(!clearHint.hidden)
        } else if (!c.drag) showPalette(palette.hidden)
        else if (c.over) c.over.click()
        else showPalette(false)
      } else showPalette(false)
      control = null
      clearHint.hidden = true
      c.over?.classList.remove('over')
    }
    button.onclick = e => {
      if (e.detail || drawingActive()) return
      if (button === current) showPalette(palette.hidden)
      else edit(false)
    }
  }

  return {
    busy: () => Boolean(control),
    selected: () => tool,
    setUndoEnabled(enabled) { undo.disabled = !enabled },
    dismissPalette() {
      if (palette.hidden) return false
      showPalette(false)
      return true
    }
  }
}
