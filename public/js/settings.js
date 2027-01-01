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

function rememberChoice(samples, name, apply) {
  const storageKey = `croquis-${name}`
  let saved
  try {
    saved = localStorage.getItem(storageKey)
  } catch {
    // Use the default when browser storage is unavailable.
  }

  const options = Array.from(samples.querySelectorAll('input[type="radio"]'))
  const selected = options.find(option => option.value === saved)
    ?? options.find(option => option.defaultChecked)
  selected.checked = true
  apply(selected.value)

  samples.onchange = event => {
    const { value } = event.target
    apply(value)
    try {
      localStorage.setItem(storageKey, value)
    } catch {
      // Keep the choice for this session when browser storage is unavailable.
    }
  }
}

export function setupSettings(canvas, setAccent) {
  const accentSamples = document.querySelector('#accent-samples')
  const paperSamples = document.querySelector('#paper-samples')

  document.querySelectorAll('#settings [data-sheet-icon]').forEach(slot => {
    slot.innerHTML = lucideIcon(slot.dataset.sheetIcon)
  })

  accentSamples.innerHTML = accents.map(([label, color], index) => `
    <label>
      <input type="radio" name="accent" value="${color}" data-label="${label}" autocomplete="off" ${index === 0 ? 'checked' : ''}>
      <span style="background-color: ${color}"></span>
    </label>
  `).join('')

  rememberChoice(accentSamples, 'accent', setAccent)
  rememberChoice(paperSamples, 'paper', pattern => canvas.dataset.paper = pattern)
  const dock = document.querySelector('#dock')
  rememberChoice(document.querySelector('#handedness'), 'handedness', hand => dock.dataset.hand = hand)
  setupShareApp()
}
