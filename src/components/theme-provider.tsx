import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react"

/**
 * In-repo replacement for `next-themes` with the same observable behaviour:
 * storage key `theme`, `system` by default and following the OS live, the
 * resolved class plus `color-scheme` on `<html>` before first paint, no CSS
 * transitions while switching, tabs kept in sync, and the `d` hotkey.
 */

export type Theme = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

/** next-themes' default key, so choices stored before the swap still apply. */
export const THEME_STORAGE_KEY = "theme"
export const DEFAULT_THEME: Theme = "system"

const THEME_CHANGE_EVENT = "app:theme-change"
const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)"

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark" || value === "system"
}

function resolveTheme(theme: Theme, systemPrefersDark: boolean): ResolvedTheme {
  if (theme === "system") return systemPrefersDark ? "dark" : "light"
  return theme
}

function readStoredTheme(fallback: Theme): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    return isTheme(stored) ? stored : fallback
  } catch {
    // Storage throws in some privacy modes; the fallback still works.
    return fallback
  }
}

function getSystemPrefersDark(): boolean {
  return window.matchMedia(DARK_SCHEME_QUERY).matches
}

function subscribeToThemeChanges(onChange: () => void) {
  const media = window.matchMedia(DARK_SCHEME_QUERY)
  window.addEventListener("storage", onChange)
  window.addEventListener(THEME_CHANGE_EVENT, onChange)
  media.addEventListener("change", onChange)

  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(THEME_CHANGE_EVENT, onChange)
    media.removeEventListener("change", onChange)
  }
}

/** Blocks every CSS transition for one frame, as `disableTransitionOnChange` did. */
function withoutTransitions(apply: () => void) {
  const style = document.createElement("style")
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;transition:none!important}"
    )
  )
  document.head.appendChild(style)
  apply()
  // Force a style recalculation before the transitions come back.
  void window.getComputedStyle(document.body).opacity
  requestAnimationFrame(() => style.remove())
}

function applyThemeToDocument(theme: ResolvedTheme) {
  const root = document.documentElement
  if (root.classList.contains(theme) && root.style.colorScheme === theme) return

  withoutTransitions(() => {
    root.classList.remove("light", "dark")
    root.classList.add(theme)
    root.style.colorScheme = theme
  })
}

/**
 * Inline script for `<head>`: applies the stored theme before the first paint.
 * Mirrors `readStoredTheme` + `resolveTheme`.
 */
export function createThemeInitScript(): string {
  const key = JSON.stringify(THEME_STORAGE_KEY)
  const fallback = JSON.stringify(DEFAULT_THEME)
  const query = JSON.stringify(DARK_SCHEME_QUERY)

  // Errors are ignored on purpose: without storage the page keeps the
  // server markup and the provider resolves the theme after hydration.
  return `(function(){try{var t=localStorage.getItem(${key});if(t!=="light"&&t!=="dark"&&t!=="system"){t=${fallback}}var r=t==="system"?(window.matchMedia(${query}).matches?"dark":"light"):t;var e=document.documentElement;e.classList.remove("light","dark");e.classList.add(r);e.style.colorScheme=r}catch(_){}})();`
}

type ThemeContextValue = {
  /** `undefined` until hydration (the server cannot read storage), as with next-themes. */
  theme: Theme | undefined
  resolvedTheme: ResolvedTheme | undefined
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const getServerSnapshot = () => undefined

export function ThemeProvider({
  children,
  defaultTheme = DEFAULT_THEME,
}: {
  children: ReactNode
  defaultTheme?: Theme
}) {
  const theme = useSyncExternalStore<Theme | undefined>(
    subscribeToThemeChanges,
    () => readStoredTheme(defaultTheme),
    getServerSnapshot
  )
  const systemPrefersDark = useSyncExternalStore<boolean | undefined>(
    subscribeToThemeChanges,
    getSystemPrefersDark,
    getServerSnapshot
  )
  const resolvedTheme =
    theme === undefined || systemPrefersDark === undefined
      ? undefined
      : resolveTheme(theme, systemPrefersDark)

  // Other tabs, OS scheme changes and this tab's own writes all land here.
  useEffect(() => {
    if (resolvedTheme) applyThemeToDocument(resolvedTheme)
  }, [resolvedTheme])

  const setTheme = useCallback((nextTheme: Theme) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // Without storage the choice still applies to the current page.
    }
    applyThemeToDocument(resolveTheme(nextTheme, getSystemPrefersDark()))
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT))
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  )

  return (
    <ThemeContext.Provider value={value}>
      <ThemeHotkey />
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) throw new Error("useTheme must be used within a ThemeProvider")
  return context
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) {
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key?.toLowerCase() !== "d") {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      setTheme(resolvedTheme === "dark" ? "light" : "dark")
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [resolvedTheme, setTheme])

  return null
}
