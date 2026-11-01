import { useSyncExternalStore } from "react"

import {
  baseLocale,
  getLocale,
  locales,
  setLocale,
  type Locale,
} from "@/paraglide/runtime"

export type { Locale }
export const SUPPORTED_LOCALES = locales
export const DEFAULT_LOCALE = baseLocale

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Active locale. On the server it is the request's locale (set by
 * `paraglideMiddleware` in `src/server.ts`); in the browser it follows the
 * cookie and `switchLocale`.
 */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getLocale, getLocale)
}

/**
 * Stores the choice in the locale cookie and re-renders in place, as the old
 * switcher did, instead of Paraglide's default full reload. The next server
 * render reads the same cookie, so a reload keeps the language.
 */
export function switchLocale(next: Locale) {
  if (next === getLocale()) return
  void setLocale(next, { reload: false })
  document.documentElement.lang = next
  for (const listener of listeners) listener()
}
