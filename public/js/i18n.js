import en from './locales/en.js'
import fr from './locales/fr.js'

const catalogs = { en, fr }
let language
let numbers
let plurals

export function updateLanguage() {
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language]
  const nextLanguage = preferred
    .map(tag => tag.toLowerCase().split('-')[0])
    .find(tag => Object.hasOwn(catalogs, tag)) ?? 'en'
  if (language === nextLanguage) return false
  language = nextLanguage
  numbers = new Intl.NumberFormat(language)
  plurals = new Intl.PluralRules(language)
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

export function historyMessage(remaining, total) {
  if (!remaining) return message('historyClear')
  const key = remaining === total ? 'historyCurrent' : 'historyCount'
  const form = plurals.select(total)
  const pluralKey = Object.hasOwn(catalogs[language], `${key}_${form}`) ? `${key}_${form}` : `${key}_other`
  return message(pluralKey, { remaining: numbers.format(remaining), total: numbers.format(total) })
}

export function translatePage() {
  document.querySelectorAll('[data-message]').forEach(element => {
    element.textContent = message(element.dataset.message)
  })
  document.querySelectorAll('[data-label]').forEach(element => {
    element.setAttribute('aria-label', message(element.dataset.label))
  })
  const buildDate = document.querySelector('#build-info time')
  if (buildDate) {
    const dates = new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' })
    buildDate.textContent = dates.format(new Date(buildDate.dateTime))
  }
}
