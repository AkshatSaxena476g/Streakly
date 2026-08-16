// Centralized theme helpers for Dark Mode.
//
// The theme is stored as the string "dark" (or absent) under
// `streakly-theme` in localStorage and applied globally by toggling the
// `dark` class on <html>. All components react via Tailwind `dark:`
// variants — no per-component JS checks.

export const THEME_STORAGE_KEY = 'streakly-theme'

export type Theme = 'light' | 'dark'

/** Read the saved theme preference, defaulting to the normal (light) theme. */
export function getStoredTheme(): Theme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    // localStorage unavailable (e.g. private mode): use the default theme.
    return 'light'
  }
}

/** Apply a theme globally by toggling the `dark` class on <html>. */
export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}
