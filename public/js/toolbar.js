import { drawingTools, icon } from './tools.js'
import { config } from './config.js'
import { lucideIcon } from './icons.js'
import { message, setMessage } from './i18n.js'
import { animate, spring } from '../vendor/motion.js'

const settingsEntry = {
  label: 'settings',
  action: true,
  markup: lucideIcon('settings')
}
const entryIcon = entry => entry.action ? entry.markup : icon(entry)
const panelCloseEase = [0.32, 0.72, 0, 1]

export function createToolbar(drawing, drawingActive) {
  let tools = drawingTools()
  const settingsIndex = tools.length
  const entries = [...tools, settingsEntry]
  const dock = document.querySelector('#dock')
  const controls = document.querySelector('#controls')
  const current = document.querySelector('#current')
  const undo = document.querySelector('#undo')
  const locatePanel = document.querySelector('#locate-panel')
  const locateButton = document.querySelector('#locate')
  const palette = document.querySelector('#palette')
  const carousel = document.querySelector('#carousel')
  const carouselTrack = document.querySelector('#carousel-track')
  const history = document.querySelector('#history')
  const historyTrack = document.querySelector('#history-track')
  const settings = document.querySelector('#settings')
  const settingsTitle = document.querySelector('#settings-title')
  const settingsHome = document.querySelector('#settings-home')
  const guide = document.querySelector('#settings-guide')
  const guideOpenButton = document.querySelector('#guide-open')
  const guideBackButton = document.querySelector('#guide-back')
  const saveSettingsButton = document.querySelector('#settings-save')
  undo.innerHTML = lucideIcon('undo')
  locateButton.innerHTML = lucideIcon('locate')
  saveSettingsButton.innerHTML = lucideIcon('save')
  let selected = 0
  let historyLength = 0
  let gesture
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const panelMotions = new WeakMap()
  let returningPanel
  let closingPanel

  locateButton.onclick = () => {
    if (!gesture && !closingPanel && !controls.hidden && !drawingActive()) {
      drawing.locate(controls.getBoundingClientRect().top)
      current.focus()
    }
  }

  function panelTransform(from, to) {
    const x = dock.dataset.hand === 'left' ? to.right - from.right : to.left - from.left
    const y = to.bottom - from.bottom
    return `translate(${x}px, ${y}px) scale(${to.width / from.width}, ${to.height / from.height})`
  }

  function morph(panel, from, duration) {
    returningPanel?.remove()
    panelMotions.get(panel)?.cancel()
    if (reducedMotion.matches) return
    const to = panel.getBoundingClientRect()
    const start = panelTransform(to, from)
    panelMotions.set(panel, animate(panel, { transform: [start, 'translate(0px, 0px) scale(1, 1)'] }, {
      type: spring, duration: duration / 1000, bounce: config.toolbar.morphBounce
    }))
  }

  function returnToToolbar(from) {
    returningPanel?.remove()
    if (reducedMotion.matches) return
    const to = controls.getBoundingClientRect()
    const surface = document.createElement('div')
    surface.className = 'panel glass-panel returning-panel'
    surface.setAttribute('aria-hidden', 'true')
    surface.style.width = from.width + 'px'
    surface.style.height = from.height + 'px'
    surface.style.bottom = dock.getBoundingClientRect().bottom - from.bottom + 'px'
    dock.prepend(surface)
    returningPanel = surface
    const end = `translateY(${to.bottom - from.bottom}px) scale(${to.width / from.width}, ${to.height / from.height})`
    animate(surface, { transform: ['translateY(0px) scale(1, 1)', end], opacity: [1, 0] }, {
      type: spring,
      duration: config.toolbar.panelMorphDuration / 1000,
      bounce: 0,
      onComplete: () => {
        surface.remove()
        if (returningPanel === surface) returningPanel = undefined
      }
    })
  }

  function closeIntoToolbar(panel, duration, restoreFocus = false) {
    const from = panel.getBoundingClientRect()
    panelMotions.get(panel)?.cancel()
    showPalette(false)
    if (reducedMotion.matches) {
      panel.hidden = true
      if (restoreFocus) current.focus()
      return
    }

    closingPanel = panel
    panel.inert = true
    panel.style.setProperty('--close-bottom', dock.getBoundingClientRect().bottom - from.bottom + 'px')
    panel.classList.add('closing-panel')
    const crossfade = panel === carousel
    controls.inert = true
    if (!crossfade) controls.style.visibility = 'hidden'
    const surface = panel.getBoundingClientRect()
    const to = controls.getBoundingClientRect()
    const start = panelTransform(surface, from)
    const end = panelTransform(surface, to)
    const children = Array.from(panel.children)
    const incoming = crossfade ? Array.from(controls.querySelectorAll('button:enabled')) : []
    const seconds = duration / 1000
    animate(children, { opacity: [1, 0] }, crossfade
      ? { duration: seconds, ease: panelCloseEase }
      : { duration: seconds * 0.55, ease: 'easeIn' })
    if (crossfade) animate(incoming, { opacity: [0, 1] }, { duration: seconds, ease: panelCloseEase })
    animate(panel, { transform: [start, end] }, {
      duration: seconds,
      ease: panelCloseEase,
      onComplete: () => {
        panel.hidden = true
        panel.classList.remove('closing-panel')
        panel.style.removeProperty('--close-bottom')
        panel.style.removeProperty('transform')
        for (const child of [...children, ...incoming]) child.style.removeProperty('opacity')
        panel.inert = false
        controls.inert = false
        controls.style.removeProperty('visibility')
        closingPanel = undefined
        if (restoreFocus) current.focus()
      }
    })
  }

  function setPressed(button, pressed) {
    if (button && !reducedMotion.matches) {
      animate(button, { scale: pressed ? config.toolbar.pressScale : 1 }, {
        type: spring, duration: pressed ? 0.12 : 0.24, bounce: pressed ? 0 : config.toolbar.morphBounce
      })
    }
  }

  const choices = entries.map((entry, index) => {
    const button = document.createElement('button')
    button.dataset.label = entry.label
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
    const from = open ? controls.getBoundingClientRect() : null
    palette.hidden = !open
    controls.hidden = open
    current.ariaExpanded = open
    if (from) morph(palette, from, config.toolbar.panelMorphDuration)
  }

  function select(index, focus = false) {
    if (index === settingsIndex) {
      openSettings()
      return
    }
    selected = index
    current.innerHTML = icon(tools[index])
    translateCurrentTool()
    choices.slice(0, settingsIndex).forEach((button, i) => button.ariaPressed = i === index)
    if (!carousel.hidden) {
      closeIntoToolbar(carousel, config.toolbar.panelMorphDuration, focus)
      return
    }
    const from = palette.hidden ? null : palette.getBoundingClientRect()
    showPalette(false)
    if (from) returnToToolbar(from)
    if (focus) current.focus()
  }
  select(selected)

  function translateCurrentTool() {
    current.ariaLabel = message('chooseTool', { tool: message(tools[selected].label) })
  }

  function showGuide(open) {
    settingsHome.hidden = open
    guide.hidden = !open
    setMessage(settingsTitle, open ? 'guideTitle' : undefined, 'Croquis')
  }

  function backFromGuide() {
    showGuide(false)
    guideOpenButton.focus()
  }

  guideOpenButton.onclick = () => {
    showGuide(true)
    guide.scrollTop = 0
    settingsTitle.focus()
  }
  guideBackButton.onclick = backFromGuide

  function openSettings() {
    const from = (carousel.hidden ? palette : carousel).getBoundingClientRect()
    carousel.hidden = true
    showPalette(false)
    controls.hidden = true
    showGuide(false)
    settings.hidden = false
    morph(settings, from, config.toolbar.settingsMorphDuration)
    saveSettingsButton.focus()
  }

  function closeSettings() {
    if (!closingPanel) closeIntoToolbar(settings, config.toolbar.settingsMorphDuration, true)
  }
  saveSettingsButton.onclick = closeSettings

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
    gesture.toolOffset = center(nearest) - position
    carouselTrack.style.transform = `translateX(${gesture.toolOffset}px)`
  }

  function snapToTool({ selection, toolOffset }) {
    if (!toolOffset || reducedMotion.matches) {
      carouselTrack.style.transform = 'translateX(0px)'
      select(selection)
      return
    }
    closingPanel = carousel
    animate(carouselTrack, { transform: [`translateX(${toolOffset}px)`, 'translateX(0px)'] }, {
      duration: config.toolbar.carouselSnapDuration / 1000,
      ease: 'easeOut',
      onComplete: () => {
        closingPanel = undefined
        select(selection)
      }
    })
  }

  function scrubHistory(rise) {
    const height = parseFloat(getComputedStyle(historyTrack).height)
    const progress = Math.max(0, Math.min(1, rise / Math.max(1, height)))
    const undone = Math.floor(progress * historyLength)
    const remaining = historyLength - undone
    gesture.remaining = remaining
    const position = (1 - progress) * height
    historyTrack.style.setProperty('--tick-spacing', height / Math.min(historyLength, 24) + 'px')
    historyTrack.style.setProperty('--position', position + 'px')
    historyTrack.classList.toggle('at-clear', remaining === 0)
    historyTrack.classList.toggle('at-current', progress === 0)
    drawing.previewHistory(remaining)
  }

  function track(event) {
    if (gesture?.id !== event.pointerId) return
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    if (!gesture.mode && Math.max(Math.abs(dx), Math.abs(dy)) >= 10) {
      const horizontal = Math.abs(dx) >= Math.abs(dy)
      const from = (palette.hidden ? controls : palette).getBoundingClientRect()
      gesture.mode = horizontal ? 'tools' : 'history'
      setPressed(gesture.button, false)
      showPalette(false)
      if (horizontal) {
        controls.hidden = true
        panelMotions.get(carousel)?.cancel()
        carousel.hidden = false
        gesture.slotWidth = slots[0].getBoundingClientRect().width
        // The carousel slot halves the gap around a 24px icon. Scale the extra wrap gap with it.
        gesture.wrapSpace = Math.max(0, 2 * (gesture.slotWidth - 23))
        carouselTrack.style.setProperty('--wrap-space', gesture.wrapSpace + 'px')
        morph(carousel, from, config.toolbar.panelMorphDuration)
      } else if (historyLength) {
        const historyLengthPx = Math.max(1, Math.min(260, gesture.y - 24, Math.max(64, historyLength * 26)))
        history.style.setProperty('--history-start', dock.getBoundingClientRect().bottom - gesture.y + 'px')
        historyTrack.style.setProperty('--history-length', historyLengthPx + 'px')
        controls.hidden = true
        history.hidden = false
        morph(history, from, config.toolbar.panelMorphDuration)
      }
    }
    if (gesture.mode === 'tools') scrubTools(dock.dataset.hand === 'left' ? -dx : dx)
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
    if (event.button !== 0 || gesture || closingPanel || drawingActive() || !settings.hidden) return
    if (event.target.closest('#locate')) return
    dock.setPointerCapture(event.pointerId)
    gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      button: event.target.closest('button')
    }
    setPressed(gesture.button, true)
  }
  dock.onpointermove = track
  dock.onpointerup = dock.onpointercancel = dock.onlostpointercapture = event => {
    if (gesture?.id !== event.pointerId) return
    const released = event.type === 'pointerup'
    if (released) track(event)
    const finished = gesture
    gesture = undefined
    if (!finished.mode) setPressed(finished.button, false)

    if (finished.mode === 'tools') {
      if (released) snapToTool(finished)
      else select(selected)
    } else if (finished.mode === 'history') {
      if (finished.remaining !== undefined) {
        if (released) drawing.commitHistory(finished.remaining)
        else drawing.previewHistory(undefined)
      }
      if (history.hidden) showPalette(false)
      else closeIntoToolbar(history, config.toolbar.panelMorphDuration)
    } else if (released) tap(finished.button)
  }

  for (const button of [current, undo]) {
    button.onclick = event => {
      if (!event.detail && !gesture && !drawingActive()) tap(button, true)
    }
  }
  dock.onkeydown = event => {
    if (event.key !== 'Escape') return
    if (!settings.hidden) {
      if (guide.hidden) closeSettings()
      else backFromGuide()
    } else if (!palette.hidden) {
      const from = palette.getBoundingClientRect()
      showPalette(false)
      returnToToolbar(from)
      current.focus()
    }
  }

  return {
    busy: () => Boolean(gesture || closingPanel) || !settings.hidden,
    selected: () => tools[selected],
    translate() {
      translateCurrentTool()
    },
    setAccent(color) {
      tools = drawingTools(color)
      entries.splice(0, settingsIndex, ...tools)
      tools.forEach((tool, index) => choices[index].innerHTML = icon(tool))
      current.innerHTML = icon(tools[selected])
    },
    setLocateAvailable(available) {
      locatePanel.inert = !available
      locatePanel.classList.toggle('is-available', available)
    },
    setHistoryLength(length) {
      historyLength = length
      undo.disabled = length === 0
      if (length) undo.removeAttribute('aria-hidden')
      else undo.setAttribute('aria-hidden', 'true')
    },
    dismissPalette() {
      if (palette.hidden) return false
      const from = palette.getBoundingClientRect()
      showPalette(false)
      returnToToolbar(from)
      return true
    }
  }
}
