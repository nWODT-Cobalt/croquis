import { lucideIcon } from './icons.js'
import { setMessage } from './i18n.js'

export function setupInstallBanner() {
  const appMode = matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui), (display-mode: window-controls-overlay)')
  if (!isSecureContext || navigator.standalone || appMode.matches) return

  const dismissalKey = 'croquis-install-banner-dismissed'
  try {
    if (localStorage.getItem(dismissalKey)) return
  } catch {
    // The banner can still be dismissed when storage is unavailable.
  }

  const banner = document.querySelector('#install-banner')
  const action = document.querySelector('#install-action')
  const dismiss = document.querySelector('#install-dismiss')
  const help = document.querySelector('#install-help')
  let installPrompt

  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  setMessage(help, ios ? 'installIos' : 'installBrowser')

  window.addEventListener('beforeinstallprompt', event => {
    if (banner.hidden) return
    event.preventDefault()
    installPrompt = event
  })
  window.addEventListener('appinstalled', () => { banner.hidden = true })
  appMode.addEventListener('change', event => {
    if (event.matches) banner.hidden = true
  })

  action.onclick = async () => {
    if (installPrompt) {
      const prompt = installPrompt
      installPrompt = undefined
      try {
        await prompt.prompt()
        const { outcome } = await prompt.userChoice
        if (outcome === 'accepted') banner.hidden = true
        return
      } catch {
        // Show the manual instructions if the browser cannot open its prompt.
      }
    }
    help.hidden = !help.hidden
    action.ariaExpanded = !help.hidden
  }
  dismiss.innerHTML = lucideIcon('close')
  dismiss.onclick = () => {
    banner.hidden = true
    document.querySelector('#current').focus()
    try {
      localStorage.setItem(dismissalKey, '1')
    } catch {
      // Leave the banner hidden for this visit.
    }
  }
  banner.hidden = false
}
