import { useCallback, useMemo, useSyncExternalStore } from "react"

const CHANGE_EVENT = "app-preference-change"
const fallback = new Map<string, string | null>()
const serverSnapshot = () => null
const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify)
  window.addEventListener(CHANGE_EVENT, notify)
  return () => {
    window.removeEventListener("storage", notify)
    window.removeEventListener(CHANGE_EVENT, notify)
  }
}
const mountedSnapshot = () => true
const serverMountedSnapshot = () => false

/** Versioned browser preference, shared by table settings and view modes. */
export function usePersistentPreference<T>({
  storageKey,
  version = 1,
  defaultValue,
  reconcile,
}: {
  storageKey: string
  version?: number
  defaultValue: () => T
  reconcile?: (stored: T) => T
}) {
  const read = useCallback(() => {
    if (fallback.has(storageKey)) return fallback.get(storageKey) ?? null
    try {
      return window.localStorage.getItem(storageKey)
    } catch {
      return null
    }
  }, [storageKey])
  const raw = useSyncExternalStore(subscribe, read, serverSnapshot)
  const isHydrated = useSyncExternalStore(
    subscribe,
    mountedSnapshot,
    serverMountedSnapshot
  )
  const prefs = useMemo(() => {
    try {
      if (raw) {
        const stored = JSON.parse(raw)
        if (stored.version === version && Object.hasOwn(stored, "data"))
          return reconcile ? reconcile(stored.data) : (stored.data as T)
      }
    } catch {
      /* Invalid storage uses the caller's default. */
    }
    return defaultValue()
  }, [raw, version, defaultValue, reconcile])
  const write = useCallback(
    (value: string | null) => {
      try {
        if (value === null) window.localStorage.removeItem(storageKey)
        else window.localStorage.setItem(storageKey, value)
        fallback.delete(storageKey)
      } catch {
        fallback.set(storageKey, value)
      }
      window.dispatchEvent(new Event(CHANGE_EVENT))
    },
    [storageKey]
  )
  const setPrefs = useCallback(
    (next: T) => write(JSON.stringify({ version, data: next })),
    [write, version]
  )
  const clearPrefs = useCallback(() => write(null), [write])
  return useMemo(
    () => ({ prefs, setPrefs, clearPrefs, isHydrated }),
    [prefs, setPrefs, clearPrefs, isHydrated]
  )
}
