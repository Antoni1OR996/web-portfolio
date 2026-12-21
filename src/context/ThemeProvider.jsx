import { useCallback, useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './ThemeContext.js'
import { readStorage, writeStorage } from '../utils/storage.js'

export const THEME_STORAGE_KEY = 'portfolio-theme'

// Oscuro por defecto siempre; no se sigue prefers-color-scheme.
function getInitialTheme() {
  return readStorage(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Se persiste solo cuando el usuario elige, no en el primer montaje.
  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    writeStorage(THEME_STORAGE_KEY, next)
  }, [theme])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
