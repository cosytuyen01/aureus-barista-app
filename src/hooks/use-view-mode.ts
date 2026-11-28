import { useCallback } from "react"
import { usePersistentPreference } from "./use-persistent-preference"

/** Preferences are scoped by account and resource, independently of the URL. */
export function useViewMode<T extends string>({
  preferenceKey,
  userId,
  options,
  defaultValue,
}: {
  preferenceKey: string
  userId: string
  options: readonly { value: T }[]
  defaultValue: T
}) {
  const getDefault = useCallback(() => defaultValue, [defaultValue])
  const reconcile = useCallback(
    (stored: T) =>
      options.some((option) => option.value === stored) ? stored : defaultValue,
    [options, defaultValue]
  )
  const preference = usePersistentPreference({
    storageKey: `view-mode:${encodeURIComponent(userId)}:${preferenceKey}`,
    defaultValue: getDefault,
    reconcile,
  })
  return {
    value: preference.prefs,
    setValue: preference.setPrefs,
    isHydrated: preference.isHydrated,
  }
}
