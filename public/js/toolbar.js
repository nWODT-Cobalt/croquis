import { tools, icon } from './tools.js'
import { config } from './config.js'
import { lucideIcon } from './icons.js'

const entries = [...tools, {
  name: 'Settings',
  action: true,
  markup: lucideIcon('settings')
}]
const settingsIndex = entries.length - 1
const entryIcon = entry => entry.action ? entry.markup : icon(entry)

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
  const settings = document.querySelector('#settings')
  const closeSettingsButton = document.querySelector('#settings-close')
  undo.innerHTML = lucideIcon('undo')
  closeSettingsButton.innerHTML = lucideIcon('close')
  let selected = 0
  let historyLength = 0
  let gesture

  const choices = entries.map((entry, index) => {
    const button = document.createElement('button')
    button.ariaLabel = entry.name
    button.innerHTML = entryIcon(entry)
    if (entry.action) {
      button.className = 'settings-choice'
      button.setAttribute('aria-haspopup', 'dialog')
    }
    button.onclick = event => {
      if (!event.detail && !gesture && !drawingActive()) select(index, true)
    }
    palette.append(button)
    return button
  })

  const middleSlot = Math.floor(entries.length / 2) + 1
  const slots = Array.from({ length: 2 * middleSlot + 1 }, () => {
    const slot = document.createElement('span')
    carouselTrack.append(slot)
    return slot
  })
  const wrap = index => ((index % entries.length) + entries.length) % entries.length

  function showPalette(open) {
    palette.hidden = !open
    controls.hidden = open
    current.ariaExpanded = open
  }

  function select(index, focus = false) {
    if (index === settingsIndex) {
      openSettings()
      return
    }
    selected = index
    current.innerHTML = icon(tools[index])
    current.ariaLabel = tools[index].name + ', choose tool'
    choices.slice(0, settingsIndex).forEach((button, i) => button.ariaPressed = i === index)
    showPalette(false)
    if (focus) current.focus()
  }
  select(selected)

  function openSettings() {
    const from = (carousel.hidden ? palette : carousel).getBoundingClientRect()
    carousel.hidden = true
    showPalette(false)
    controls.hidden = true
    settings.hidden = false
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const to = settings.getBoundingClientRect()
      settings.animate([
        { transform: `scale(${from.width / to.width}, ${from.height / to.height})` },
        { transform: 'none' }
      ], { duration: config.toolbar.settingsMorphDuration, easing: 'ease-out' })
    }
    closeSettingsButton.focus()
  }

  function closeSettings() {
    settings.hidden = true
    showPalette(false)
    current.focus()
  }
  closeSettingsButton.onclick = closeSettings

  function scrubTools(delta) {
    const { slotWidth, wrapSpace } = gesture
    const count = entries.length
    const center = item => {
      const gaps = 2 * Math.floor(item / count) + Number(wrap(item) === settingsIndex)
      return item * slotWidth + gaps * wrapSpace
    }
    const position = center(selected) - delta
    const cycle = Math.floor(position / (count * slotWidth + 2 * wrapSpace))
    let nearest = cycle * count
    for (let item = nearest + 1; item <= (cycle + 1) * count; item++) {
      if (Math.abs(center(item) - position) < Math.abs(center(nearest) - position)) nearest = item
    }
    const index = wrap(nearest)
    if (index !== gesture.selection) {
      slots.forEach((slot, i) => {
        const slotIndex = nearest + i - middleSlot
        const item = wrap(slotIndex)
        slot.innerHTML = entryIcon(entries[item])
        slot.classList.toggle('has-divider', item >= settingsIndex - 1)
        slot.style.left = center(slotIndex) - center(nearest) + 'px'
      })
      gesture.selection = index
    }
    carouselTrack.style.transform = `translateX(${center(nearest) - position}px)`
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
        // The carousel slot halves the gap around a 24px icon. Scale the extra wrap gap with it.
        gesture.wrapSpace = Math.max(0, 2 * (gesture.slotWidth - 23))
        carouselTrack.style.setProperty('--wrap-space', gesture.wrapSpace + 'px')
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
    if (event.button !== 0 || gesture || drawingActive() || !settings.hidden) return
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
      if (released && finished.selection === settingsIndex) openSettings()
      else {
        carousel.hidden = true
        select(released ? finished.selection : selected)
      }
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
    if (event.key !== 'Escape') return
    if (!settings.hidden) closeSettings()
    else if (!palette.hidden) {
      showPalette(false)
      current.focus()
    }
  }

  return {
    busy: () => Boolean(gesture) || !settings.hidden,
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
