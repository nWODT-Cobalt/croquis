import en from './locales/en.js'
import es from './locales/es.js'
import fr from './locales/fr.js'

const catalogs = { en, es, fr }
let language

export function updateLanguage() {
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language]
  const nextLanguage = preferred
    .map(tag => tag.toLowerCase().split('-')[0])
    .find(tag => Object.hasOwn(catalogs, tag)) ?? 'en'
  if (language === nextLanguage) return false
  language = nextLanguage
  document.documentElement.lang = language
  return true
}

export function message(key, values = {}) {
  const template = catalogs[language][key] ?? en[key]
  return template.replace(/\{(\w+)\}/g, (_, name) => values[name])
}

export function setMessage(element, key, fallback = '') {
  if (key) element.dataset.message = key
  else delete element.dataset.message
  element.textContent = key ? message(key) : fallback
}

export function translatePage() {
  document.querySelectorAll('[data-message]').forEach(element => {
    element.textContent = message(element.dataset.message)
  })
  document.querySelectorAll('[data-label]').forEach(element => {
    element.setAttribute('aria-label', message(element.dataset.label))
  })
}
