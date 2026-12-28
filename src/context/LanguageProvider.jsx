import { useCallback, useEffect, useMemo, useState } from 'react'
import { LanguageContext } from './LanguageContext.js'
import { DEFAULT_LANG, isSupportedLang, localeFor, translate } from '../i18n/index.js'
import { readStorage, writeStorage } from '../utils/storage.js'

export const LANG_STORAGE_KEY = 'portfolio-lang'

function getInitialLang() {
  const saved = readStorage(LANG_STORAGE_KEY)
  return isSupportedLang(saved) ? saved : DEFAULT_LANG
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLang)

  const setLang = useCallback((next) => {
    if (!isSupportedLang(next)) return
    setLangState(next)
    // Se persiste solo cuando el usuario elige, no en el primer montaje.
    writeStorage(LANG_STORAGE_KEY, next)
  }, [])

  const t = useCallback((key) => translate(lang, key), [lang])

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang)
    document.title = translate(lang, 'meta.title')
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', translate(lang, 'meta.description'))
  }, [lang])

  const value = useMemo(
    () => ({ lang, setLang, t, locale: localeFor(lang) }),
    [lang, setLang, t],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
