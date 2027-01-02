import { config } from './config.js'
import { lucideIcon } from './icons.js'
import { setMessage } from './i18n.js'

const accents = [
  ['blue', config.inks.accent],
  ['red', '#FF2400'],
  ['orange', '#FF8200'],
  ['lime', '#E3FC01'],
  ['green', '#00EA81']
]

function setupShareApp() {
  const share = document.querySelector('#share-app')
  const status = document.querySelector('#share-status')
  const data = { url: 'https://nwodt-cobalt.github.io/croquis/' }
  let sharing = false

  share.onclick = async () => {
    if (sharing) return
    sharing = true
    setMessage(status)
    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
        try {
          await navigator.share(data)
          return
        } catch (error) {
          if (error.name === 'AbortError') return
        }
      }
      await navigator.clipboard.writeText(data.url)
      setMessage(status, 'shareCopied')
    } catch {
      setMessage(status, 'shareFailed')
    } finally {
      sharing = false
    }
  }
}

function rememberChoice(select, name, apply) {
  const storageKey = `croquis-${name}`
  let saved
  try {
    saved = localStorage.getItem(storageKey)
  } catch {
    // Use the default when browser storage is unavailable.
  }

  const options = Array.from(select.options)
  const selected = options.find(option => option.value === saved)
    ?? options.find(option => option.defaultSelected)
    ?? options[0]
  select.value = selected.value
  apply(select.value)

  select.onchange = () => {
    const { value } = select
    apply(value)
    try {
      localStorage.setItem(storageKey, value)
    } catch {
      // Keep the choice for this session when browser storage is unavailable.
    }
  }
}

function setupPicker(select, name, renderPreview, apply) {
  const preview = select.nextElementSibling
  if (CSS.supports('appearance: base-select') && CSS.supports('selector(::picker(select))')) {
    select.classList.add('visual-picker')
    for (const option of select.options) {
      const sample = preview.cloneNode(true)
      sample.removeAttribute('id')
      sample.removeAttribute('data-sheet-icon')
      renderPreview(sample, option.value)

      const label = document.createElement('span')
      label.dataset.message = option.dataset.message
      delete option.dataset.message
      option.replaceChildren(sample, label)
    }
    select.onkeydown = event => {
      if (event.key === 'Escape' && select.matches(':open')) event.stopPropagation()
    }
  }

  rememberChoice(select, name, value => {
    renderPreview(preview, value)
    apply(value)
  })
}

export function setupSettings(canvas, setAccent) {
  const accentChoice = document.querySelector('#accent-choice')
  const dock = document.querySelector('#dock')

  document.querySelectorAll('#settings [data-sheet-icon]').forEach(slot => {
    slot.innerHTML = lucideIcon(slot.dataset.sheetIcon)
  })

  accentChoice.innerHTML = accents.map(([label, color]) =>
    `<option value="${color}" data-message="${label}"></option>`
  ).join('')

  setupPicker(accentChoice, 'accent',
    (preview, color) => preview.style.backgroundColor = color, setAccent)
  setupPicker(document.querySelector('#paper-choice'), 'paper',
    (preview, pattern) => preview.dataset.paper = pattern, pattern => canvas.dataset.paper = pattern)
  setupPicker(document.querySelector('#handedness-choice'), 'handedness',
    (preview, hand) => preview.dataset.hand = hand, hand => dock.dataset.hand = hand)
  setupShareApp()
}
