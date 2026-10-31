"use client";

/**
 * localStorage persistence for table preferences.
 *
 * SSR-safe: the first render always returns `defaultValue` and hydration
 * happens in an effect, so server and client markup match. Callers gate on
 * `isHydrated` before rendering the table to avoid a settings flicker.
 */

import * as React from "react";

/**
 * Tiền tố mặc định cho key localStorage. Project nào cần giữ nguyên key cũ
 * (đã có dữ liệu người dùng lưu sẵn) thì truyền `storagePrefix` khi gọi.
 */
const DEFAULT_STORAGE_PREFIX = "table-prefs";

interface StoredPrefs<TValue> {
  version: number;
  data: TValue;
}

export interface UseTablePrefsProps<TValue> {
  tableId: string;
  version?: number;
  defaultValue: () => TValue;
  /** Migrate a stored shape after a schema change — drop unknown column ids etc. */
  reconcile?: (stored: TValue) => TValue;
  /** Overrides `DEFAULT_STORAGE_PREFIX`; giữ nguyên key cũ khi cần. */
  storagePrefix?: string;
}

export interface TablePrefsHandle<TValue> {
  prefs: TValue;
  setPrefs: (next: TValue) => void;
  clearPrefs: () => void;
  isHydrated: boolean;
}

export function useTablePrefs<TValue>({
  tableId,
  version = 1,
  defaultValue,
  reconcile,
  storagePrefix,
}: UseTablePrefsProps<TValue>): TablePrefsHandle<TValue> {
  const storageKey = `${storagePrefix ?? DEFAULT_STORAGE_PREFIX}:${tableId}`;

  const [prefs, setPrefsState] = React.useState<TValue>(defaultValue);
  const [isHydrated, setIsHydrated] = React.useState(false);

  const reconcileRef = React.useRef(reconcile);
  reconcileRef.current = reconcile;
  const defaultValueRef = React.useRef(defaultValue);
  defaultValueRef.current = defaultValue;

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredPrefs<TValue>;
        if (parsed.version === version) {
          const value = reconcileRef.current
            ? reconcileRef.current(parsed.data)
            : parsed.data;
          setPrefsState(value);
        }
        // A version mismatch falls through to the default — the stored shape
        // predates the current schema and reconcile cannot be trusted.
      }
    } catch {
      // Corrupt or unavailable storage: fall back to defaults silently.
    }
    setIsHydrated(true);
  }, [storageKey, version]);

  const setPrefs = React.useCallback(
    (next: TValue) => {
      setPrefsState(next);
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({ version, data: next } satisfies StoredPrefs<TValue>),
        );
      } catch {
        // Quota or private-mode failures must not break the table.
      }
    },
    [storageKey, version],
  );

  const clearPrefs = React.useCallback(() => {
    setPrefsState(defaultValueRef.current());
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [storageKey]);

  // Object literal mới mỗi render sẽ lan identity churn lên `useTableSettings`
  // rồi tới mọi `useCallback(..., [settings])` ở consumer — bảng dựng lại
  // handler liên tục và có thể rơi vào vòng render không dừng.
  return React.useMemo(
    () => ({ prefs, setPrefs, clearPrefs, isHydrated }),
    [clearPrefs, isHydrated, prefs, setPrefs],
  );
}
