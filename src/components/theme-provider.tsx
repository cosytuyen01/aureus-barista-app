import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
} from "react"

/**
 * Theme cố định light — app không còn dark/system toggle.
 * Giữ `useTheme` / init script để caller cũ (Sonner, FormCard) không đổi API.
 */

export type Theme = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

export const THEME_STORAGE_KEY = "theme"
export const DEFAULT_THEME: Theme = "light"
export const FIXED_THEME: ResolvedTheme = "light"

function applyLightToDocument() {
  const root = document.documentElement
  root.classList.remove("dark")
  if (!root.classList.contains("light")) root.classList.add("light")
  root.style.colorScheme = "light"
}

/**
 * Inline script for `<head>`: luôn gắn class light trước paint,
 * và xoá lựa chọn theme cũ trong localStorage nếu còn.
 */
export function createThemeInitScript(): string {
  const key = JSON.stringify(THEME_STORAGE_KEY)
  return `(function(){try{localStorage.removeItem(${key});var e=document.documentElement;e.classList.remove("dark");e.classList.add("light");e.style.colorScheme="light"}catch(_){}})();`
}

type ThemeContextValue = {
  theme: Theme
  resolvedTheme: ResolvedTheme
  /** No-op — theme bị khóa light. */
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const FIXED_VALUE: ThemeContextValue = {
  theme: FIXED_THEME,
  resolvedTheme: FIXED_THEME,
  setTheme: () => {},
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    applyLightToDocument()
  }, [])

  const value = useMemo(() => FIXED_VALUE, [])

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) throw new Error("useTheme must be used within a ThemeProvider")
  return context
}
