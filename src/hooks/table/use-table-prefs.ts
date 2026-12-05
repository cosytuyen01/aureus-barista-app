import { usePersistentPreference } from "@/hooks/use-persistent-preference"

export interface UseTablePrefsProps<TValue> {
  tableId: string
  version?: number
  defaultValue: () => TValue
  /** Migrate a stored shape after a schema change — drop unknown column ids etc. */
  reconcile?: (stored: TValue) => TValue
  /** Overrides `DEFAULT_STORAGE_PREFIX`; giữ nguyên key cũ khi cần. */
  storagePrefix?: string
}

export interface TablePrefsHandle<TValue> {
  prefs: TValue
  setPrefs: (next: TValue) => void
  clearPrefs: () => void
  isHydrated: boolean
}

export function useTablePrefs<TValue>({
  tableId,
  storagePrefix = "table-prefs",
  ...options
}: UseTablePrefsProps<TValue>): TablePrefsHandle<TValue> {
  return usePersistentPreference({
    ...options,
    storageKey: `${storagePrefix}:${tableId}`,
  })
}
