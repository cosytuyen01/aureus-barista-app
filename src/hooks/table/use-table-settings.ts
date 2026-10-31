"use client";

/**
 * Draft / applied settings state machine, ported from the reference MRT module's
 * `useAdminTableSettings`.
 *
 *   draft   — what the sheet is editing right now
 *   applied — what the table renders from, and what is persisted
 *
 * The split exists so a user can rearrange columns freely and only pay the
 * re-render on Apply. `patchApplied` is the escape hatch for changes that must
 * land immediately without an Apply — column resizing is the motivating case,
 * and so is the pin/unpin toggle in the column header's own dropdown menu
 * (`DataTableHeadMenu` → TanStack's `column.pin()` → `onColumnPinningChange`
 * on the screen → straight into `patchApplied`, never through the sheet).
 */

import * as React from "react";

import {
  sortByOrder,
  type BaseTableSettings,
} from "@/components/table/settings/table-settings-types";

import { type TablePrefsHandle, useTablePrefs } from "./use-table-prefs";

export interface UseTableSettingsProps<TSettings extends BaseTableSettings> {
  tableId: string;
  version?: number;
  defaultValue: () => TSettings;
  reconcile?: (stored: TSettings) => TSettings;
  clone?: (settings: TSettings) => TSettings;
  /** Truyền xuống `useTablePrefs` — xem đó để biết vì sao cần. */
  storagePrefix?: string;
}

export interface TableSettingsHandle<TSettings extends BaseTableSettings> {
  draft: TSettings;
  applied: TSettings;
  isHydrated: boolean;
  /** Edit the draft without touching what the table renders. */
  patchDraft: (patch: Partial<TSettings>) => void;
  /** Write straight through to applied + storage, bypassing Apply. */
  patchApplied: (patch: Partial<TSettings>) => void;
  /** Commit draft → applied. */
  apply: (
    onBeforeApply?: (draft: TSettings, applied: TSettings) => void,
  ) => void;
  /** Discard draft edits. */
  reset: () => void;
  /** Reset applied + draft to defaults and drop the stored value. */
  clear: () => void;
  prefs: TablePrefsHandle<TSettings>;
}

/**
 * So khớp hai bản settings theo GIÁ TRỊ.
 *
 * Đủ sâu cho shape thật của `BaseTableSettings`: cờ boolean, mảng chuỗi
 * (pin/order) và map số (`columnSizing`) — không có object lồng sâu hơn.
 */
function isSameSettings<TSettings extends BaseTableSettings>(
  a: TSettings,
  b: TSettings,
): boolean {
  if (a === b) return true;

  const keys = Object.keys(a) as (keyof TSettings)[];
  if (keys.length !== Object.keys(b).length) return false;

  return keys.every((key) => {
    const left = a[key];
    const right = b[key];
    if (left === right) return true;

    if (Array.isArray(left) && Array.isArray(right)) {
      return (
        left.length === right.length &&
        left.every((item, index) => item === right[index])
      );
    }

    if (
      left && right &&
      typeof left === "object" && typeof right === "object"
    ) {
      const l = left as Record<string, unknown>;
      const r = right as Record<string, unknown>;
      const lk = Object.keys(l);
      return (
        lk.length === Object.keys(r).length &&
        lk.every((k) => l[k] === r[k])
      );
    }

    return false;
  });
}

function shallowClone<TSettings>(settings: TSettings): TSettings {
  return structuredClone(settings);
}

/**
 * Keep `pinLeftColumns`/`pinRightColumns` sorted the same way as
 * `columnOrder` — see `sortByOrder` for why this has to hold at ALL times,
 * not just right after the settings sheet's own handlers run.
 *
 * This is the ONE place that guarantees it: every write to `applied`
 * (`patchApplied`, `apply`) and every hydration read (`reconcile`, wired
 * below) passes through here, regardless of WHICH caller produced the patch
 * — the settings sheet, or a column header's own pin/unpin dropdown
 * (`column.pin()` on TanStack bypasses the sheet entirely and lands straight
 * on `patchApplied`). Centralizing here means no module has to remember to
 * call `sortByOrder` itself.
 */
function normalizePinOrder<TSettings extends BaseTableSettings>(
  settings: TSettings,
): TSettings {
  const pinLeftColumns = sortByOrder(settings.columnOrder, settings.pinLeftColumns);
  const pinRightColumns = sortByOrder(settings.columnOrder, settings.pinRightColumns);

  const sameLeft = pinLeftColumns.every(
    (id, index) => id === settings.pinLeftColumns[index],
  );
  const sameRight = pinRightColumns.every(
    (id, index) => id === settings.pinRightColumns[index],
  );
  if (sameLeft && sameRight) return settings;

  return { ...settings, pinLeftColumns, pinRightColumns };
}

export function useTableSettings<TSettings extends BaseTableSettings>({
  tableId,
  version = 1,
  defaultValue,
  reconcile,
  clone = shallowClone,
  storagePrefix,
}: UseTableSettingsProps<TSettings>): TableSettingsHandle<TSettings> {
  // Chạy CHO MỌI table, kể cả module không tự khai `reconcile` — dữ liệu cũ
  // lưu từ trước khi bất biến pin/order này tồn tại vẫn cần được vá lúc load
  // lại trang, không chỉ những lần tương tác mới. Không cần tự giữ ref cho
  // `reconcile` — `useTablePrefs` bên dưới đã làm việc đó cho chính hàm này
  // (đọc `reconcileRef.current` mới nhất khi effect hydrate chạy), nên đổi
  // reference qua từng lần render là vô hại, không cần chặn bằng `[]`.
  const reconcileWithPinOrder = React.useCallback(
    (stored: TSettings): TSettings =>
      normalizePinOrder(reconcile ? reconcile(stored) : stored),
    [reconcile],
  );

  const prefs = useTablePrefs<TSettings>({
    tableId,
    version,
    defaultValue,
    reconcile: reconcileWithPinOrder,
    storagePrefix,
  });

  const [draft, setDraft] = React.useState<TSettings>(() => clone(prefs.prefs));

  // Adopt the stored value into the draft once hydration lands, unless the user
  // has already started editing.
  const hasEditedRef = React.useRef(false);
  const cloneRef = React.useRef(clone);
  cloneRef.current = clone;
  const prefsRef = React.useRef(prefs.prefs);
  prefsRef.current = prefs.prefs;

  React.useEffect(() => {
    if (prefs.isHydrated && !hasEditedRef.current) {
      setDraft(cloneRef.current(prefsRef.current));
    }
  }, [prefs.isHydrated]);

  const patchDraft = React.useCallback((patch: Partial<TSettings>) => {
    hasEditedRef.current = true;
    setDraft((prev) => normalizePinOrder({ ...prev, ...patch }));
  }, []);

  const patchApplied = React.useCallback(
    (patch: Partial<TSettings>) => {
      const next = normalizePinOrder({ ...prefs.prefs, ...patch });

      // `DataTable` phát `onColumnSizingChange` mỗi lần layout đo lại — trong
      // bố cục master-detail (panel kéo giãn được) chuyện đó xảy ra liên tục.
      // Ghi lại đúng giá trị đang có sẽ kích một vòng
      // render → đo → ghi → render không có điểm dừng, đủ để treo tab.
      if (isSameSettings(next, prefs.prefs)) return;

      prefs.setPrefs(next);
      setDraft((prev) => normalizePinOrder({ ...prev, ...patch }));
    },
    [prefs],
  );

  const apply = React.useCallback(
    (onBeforeApply?: (draft: TSettings, applied: TSettings) => void) => {
      onBeforeApply?.(draft, prefs.prefs);
      prefs.setPrefs(normalizePinOrder(clone(draft)));
      hasEditedRef.current = false;
    },
    [clone, draft, prefs],
  );

  const reset = React.useCallback(() => {
    setDraft(clone(prefs.prefs));
    hasEditedRef.current = false;
  }, [clone, prefs.prefs]);

  const clear = React.useCallback(() => {
    const next = defaultValue();
    prefs.clearPrefs();
    setDraft(clone(next));
    hasEditedRef.current = false;
  }, [clone, defaultValue, prefs]);

  // Object literal mới mỗi render làm mọi `useCallback(..., [settings])` ở
  // consumer trở nên vô nghĩa, kéo theo bảng dựng lại handler liên tục.
  return React.useMemo(
    () => ({
      draft,
      applied: prefs.prefs,
      isHydrated: prefs.isHydrated,
      patchDraft,
      patchApplied,
      apply,
      reset,
      clear,
      prefs,
    }),
    [
      apply,
      clear,
      draft,
      patchApplied,
      patchDraft,
      prefs,
      reset,
    ],
  );
}
