import { config } from './config.js'

const accents = [
  ['Blue', config.inks.accent],
  ['Red', '#FF2400'],
  ['Orange', '#FF8200'],
  ['Lime', '#E3FC01'],
  ['Green', '#00EA81']
]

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

  accentSamples.innerHTML = accents.map(([name, color], index) => `
    <label>
      <input type="radio" name="accent" value="${color}" aria-label="${name}" autocomplete="off" ${index === 0 ? 'checked' : ''}>
      <span style="background-color: ${color}"></span>
    </label>
  `).join('')

  rememberChoice(accentSamples, 'accent', setAccent)
  rememberChoice(paperSamples, 'paper', pattern => canvas.dataset.paper = pattern)
}
