import { tools, icon } from './tools.js'

export function createToolbar(drawing, drawingActive) {
  const dock = document.querySelector('#dock')
  const controls = document.querySelector('#controls')
  const current = document.querySelector('#current')
  const undo = document.querySelector('#undo')
  const palette = document.querySelector('#palette')
  const carousel = document.querySelector('#carousel')
  const carouselTrack = document.querySelector('#carousel-track')
  const history = document.querySelector('#history')
  const historyTrack = document.querySelector('#history-track')
  const historyPosition = document.querySelector('#history-position')
  let selected = 0
  let historyLength = 0
  let gesture

  const choices = tools.map((tool, index) => {
    const button = document.createElement('button')
    button.ariaLabel = tool.name
    button.innerHTML = icon(tool)
    button.onclick = event => {
      if (!event.detail && !gesture && !drawingActive()) select(index, true)
    }
    palette.append(button)
    return button
  })

  const slots = tools.map(tool => {
    const slot = document.createElement('span')
    slot.innerHTML = icon(tool)
    carouselTrack.append(slot)
    return slot
  })

  function showPalette(open) {
    palette.hidden = !open
    controls.hidden = open
    current.ariaExpanded = open
  }

  function select(index, focus = false) {
    selected = index
    current.innerHTML = icon(tools[index])
    current.ariaLabel = tools[index].name + ', choose tool'
    choices.forEach((button, i) => button.ariaPressed = i === index)
    showPalette(false)
    if (focus) current.focus()
  }
  select(selected)

  function scrubTools(delta) {
    const index = Math.max(0, Math.min(tools.length - 1, selected + Math.round(delta / gesture.slotWidth)))
    if (index === gesture.selection) return
    slots.forEach((slot, i) => slot.classList.toggle('candidate', i === index))
    gesture.selection = index
  }

  function scrubHistory(rise) {
    const height = historyTrack.getBoundingClientRect().height
    const progress = Math.max(0, Math.min(1, rise / Math.max(1, height)))
    const undone = Math.floor(progress * historyLength)
    const remaining = historyLength - undone
    gesture.remaining = remaining
    const position = (1 - progress) * height
    historyTrack.style.setProperty('--tick-spacing', height / Math.min(historyLength, 24) + 'px')
    historyTrack.style.setProperty('--position', position + 'px')
    historyTrack.classList.toggle('at-clear', remaining === 0)
    historyTrack.classList.toggle('at-current', progress === 0)
    const count = `${remaining}/${historyLength} edits`
    if (remaining === 0) historyPosition.textContent = 'Clear canvas'
    else if (remaining === historyLength) historyPosition.textContent = `Go back to current — ${count}`
    else historyPosition.textContent = count
    drawing.previewHistory(remaining)
  }

  function track(event) {
    if (gesture?.id !== event.pointerId) return
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    if (!gesture.mode && Math.max(Math.abs(dx), Math.abs(dy)) >= 10) {
      const horizontal = Math.abs(dx) >= Math.abs(dy)
      gesture.mode = horizontal ? 'tools' : 'history'
      showPalette(false)
      if (horizontal) {
        controls.hidden = true
        carousel.hidden = false
        gesture.slotWidth = slots[0].getBoundingClientRect().width
      } else if (historyLength) {
        const historyLengthPx = Math.max(1, Math.min(260, gesture.y - 24, Math.max(64, historyLength * 26)))
        history.style.setProperty('--history-start', dock.getBoundingClientRect().bottom - gesture.y + 'px')
        historyTrack.style.setProperty('--history-length', historyLengthPx + 'px')
        controls.hidden = true
        history.hidden = false
      }
    }
    if (gesture.mode === 'tools') scrubTools(dx)
    if (gesture.mode === 'history' && historyLength) scrubHistory(-dy)
  }

  function tap(button, keyboard = false) {
    if (button === current) {
      showPalette(true)
      if (keyboard) choices[selected].focus()
    } else if (button === undo && historyLength) {
      drawing.commitHistory(historyLength - 1)
    } else if (choices.includes(button)) {
      select(choices.indexOf(button))
    }
  }

  dock.onpointerdown = event => {
    if (event.button !== 0 || gesture || drawingActive()) return
    dock.setPointerCapture(event.pointerId)
    gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      button: event.target.closest('button')
    }
  }
  dock.onpointermove = track
  dock.onpointerup = dock.onpointercancel = dock.onlostpointercapture = event => {
    if (gesture?.id !== event.pointerId) return
    const released = event.type === 'pointerup'
    if (released) track(event)
    const finished = gesture
    gesture = undefined

    if (finished.mode === 'tools') {
      carousel.hidden = true
      select(released ? finished.selection : selected)
    } else if (finished.mode === 'history') {
      history.hidden = true
      showPalette(false)
      if (finished.remaining !== undefined) {
        if (released) drawing.commitHistory(finished.remaining)
        else drawing.previewHistory(undefined)
      }
    } else if (released) tap(finished.button)
  }

  for (const button of [current, undo]) {
    button.onclick = event => {
      if (!event.detail && !gesture && !drawingActive()) tap(button, true)
    }
  }
  dock.onkeydown = event => {
    if (event.key === 'Escape' && !palette.hidden) {
      showPalette(false)
      current.focus()
    }
  }

  return {
    busy: () => Boolean(gesture),
    selected: () => tools[selected],
    setHistoryLength(length) {
      historyLength = length
      undo.disabled = length === 0
    },
    dismissPalette() {
      if (palette.hidden) return false
      showPalette(false)
      return true
    }
  }
}
