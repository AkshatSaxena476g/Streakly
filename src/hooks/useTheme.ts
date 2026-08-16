import { useCallback, useEffect, useState } from 'react'
import { applyTheme, getStoredTheme, THEME_STORAGE_KEY, type Theme } from '../lib/theme'

/**
 * Dark Mode state.
 *
 * - Initializes from localStorage, so the preference survives refreshes.
 * - Applies the theme to <html> immediately on change (no page reload).
 * - Persists the choice back to localStorage on every toggle.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme())

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next)
      } catch {
        // Storage unavailable: the theme still applies for this session.
      }
      return next
    })
  }, [])

  return { theme, toggleTheme }
}
