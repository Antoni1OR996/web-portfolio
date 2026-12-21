import es from './es.js'
import en from './en.js'

export const SUPPORTED_LANGS = ['es', 'en']
export const DEFAULT_LANG = 'es'

const dictionaries = { es, en }
const locales = { es: 'es-ES', en: 'en-GB' }

export function isSupportedLang(value) {
  return SUPPORTED_LANGS.includes(value)
}

export function localeFor(lang) {
  return locales[lang] ?? locales[DEFAULT_LANG]
}

function lookup(dictionary, key) {
  const value = key.split('.').reduce((node, part) => node?.[part], dictionary)
  return typeof value === 'string' ? value : undefined
}

// Devuelve la traducción; si falta en el idioma activo, cae a ES (y avisa solo en desarrollo).
export function translate(lang, key) {
  const value = lookup(dictionaries[lang], key)
  if (value !== undefined) return value

  if (import.meta.env.DEV) {
    console.warn(`[i18n] Clave ausente "${key}" en "${lang}"`)
  }
  return lookup(dictionaries[DEFAULT_LANG], key) ?? key
}
