/**
 * AppDataTable surface classes — visual parity with AdminDataGrid / AdminHtmlTable.
 *
 * Colors & spacing come from `admin-grid-tokens` CSS vars (`--grid-*`).
 * Typography matches `useAdminTable` cell sx: 12px / Inter / body lineHeight 1 /
 * head lineHeight 1.25 + fontWeight 600.
 */

import {
  gridFont,
  gridRowAccent,
  gridSize,
} from "@/lib/configs/admin-grid-tokens"
import { cn } from "@/lib/utils"
import type { CSSProperties } from "react"

/** Inter + 12px — same contract as `gridFont` / MUI admin theme. */
export const appDataTableFontFamilyClass =
  "font-[family-name:var(--font-inter),var(--font-sans),system-ui,sans-serif]"

/** Absolute size from token (avoid rem drift vs MRT `0.75rem` / `12px`). */
export const appDataTableFontSizeClass =
  "text-[length:var(--grid-font-size,12px)]"

/** Body cell type — parity `muiTableBodyCellProps` fontSize + lineHeight: 1. */
export const appDataTableBodyTypeClass = cn(
  appDataTableFontFamilyClass,
  appDataTableFontSizeClass,
  "!leading-none font-normal text-[var(--grid-text-primary)]"
)

/** Head cell type — parity head sx fontWeight 600 + lineHeight 1.25. */
export const appDataTableHeadTypeClass = cn(
  appDataTableFontFamilyClass,
  appDataTableFontSizeClass,
  "!leading-[1.25] font-semibold text-[var(--grid-header-text)]"
)

/** Outer scroll paper — matches admin grid shell (no MUI Paper shadow). */
export const appDataTablePaperClass = cn(
  "admin-data-grid",
  // Marker riêng cho các rule CSS thuần AppDataTable trong globals.css
  // (accent bar hover/selected) — tách khỏi rule MUI-specific của MRT.
  "app-data-table",
  "relative flex h-full min-h-0 flex-1 flex-col overflow-hidden",
  "rounded-none p-[2px]",
  appDataTableFontFamilyClass,
  appDataTableFontSizeClass
)

/** Sticky thead band — opaque header tokens (replaces bg-primary/10 glass). */
export const appDataTableHeadClass = cn(
  "bg-[var(--grid-header-bg)] text-[var(--grid-header-text)]",
  "border-b-1 border-b-[var(--grid-header-border)]",
  // Pinned header cells need solid bg. Đường kẻ cột header dùng
  // `--grid-header-border` (đậm hơn): `--grid-border` có lightness gần trùng
  // `--grid-header-bg` (slate-200) nên kẻ sẽ chìm hẳn vào nền header.
  "[--head-pinned-bg:var(--grid-header-bg)]",
  "[--head-border:var(--grid-header-border)]"
)

/** Body row hover — sync pinned cells via --row-pinned-bg. */
export const appDataTableHoverRowClass = cn(
  // `!` beats shadcn TableRow `hover:bg-muted/50`.
  "hover:!bg-[var(--grid-row-hover)]",
  "hover:[--row-pinned-bg:var(--grid-row-hover)]"
)

/**
 * Master-detail / focused row.
 * Hover KHÔNG đổi màu dòng này — rule khoá nằm trong globals.css
 * (`.app-data-table tr[data-active-row="true"]:hover`), parity MRT.
 */
export const appDataTableActiveRowClass = cn(
  "!bg-[var(--grid-row-focused)]",
  "[--row-pinned-bg:var(--grid-row-focused)]"
)

/**
 * Checkbox / multi-select selection.
 * Hover KHÔNG đổi màu dòng đang chọn — rule khoá nằm trong globals.css
 * (`.app-data-table tr[data-state="selected"]:hover`), parity MRT.
 */
export const appDataTableSelectedRowClass = cn(
  // Beats `data-[state=selected]:bg-muted` on TableRow.
  "!bg-[var(--grid-row-selected)]",
  "data-[state=selected]:!bg-[var(--grid-row-selected)]",
  "[--row-pinned-bg:var(--grid-row-selected)]"
)

/** Zebra stripe — same tokens as AdminHtmlTable module rows. */
export function appDataTableStripeRowClass(index: number): string {
  const even = index % 2 === 0
  return even
    ? "!bg-[var(--grid-row-even)] [--row-pinned-bg:var(--grid-row-even)]"
    : "!bg-[var(--grid-row-odd)] [--row-pinned-bg:var(--grid-row-odd)]"
}

/** Left accent on first cell for focused/active row (parity gridRowAccent). */
export function appDataTableActiveRowMarker(
  pinBoxShadow: string | undefined
): string {
  const bar = `inset ${gridRowAccent.focusedWidthPx}px 0 0 0 var(--grid-row-focused-accent)`
  return [bar, pinBoxShadow].filter(Boolean).join(", ")
}

export const appDataTableHeadCellStyle: CSSProperties = {
  height: gridSize.headerHeight,
  maxHeight: gridSize.headerHeight,
  minHeight: gridSize.headerHeight,
  paddingTop: gridSize.cellPaddingY,
  paddingBottom: gridSize.cellPaddingY,
  paddingLeft: gridSize.cellPaddingX,
  paddingRight: gridSize.cellPaddingX,
  lineHeight: 1.25,
  boxSizing: "border-box",
  overflow: "hidden",
  verticalAlign: "middle",
}

/** Body row — parity `muiTableBodyRowProps` minHeight = gridSize.rowMinHeight. */
export const appDataTableBodyRowClass = cn(
  "box-border h-[32px] max-h-[32px] min-h-[32px]"
)

export const appDataTableBodyRowStyle: CSSProperties = {
  height: gridSize.rowMinHeight,
  maxHeight: gridSize.rowMinHeight,
  minHeight: gridSize.rowMinHeight,
}

/**
 * Body cell chrome — parity `muiTableBodyCellProps` + `gridCellPaddingSx`.
 * Height is set on both `tr` and `td` because table-cell `max-height` alone
 * is unreliable; overflow clips badges/hitboxes that would stretch the row.
 */
export function appDataTableBodyCellStyle(
  extra?: CSSProperties
): CSSProperties {
  return {
    height: gridSize.rowMinHeight,
    maxHeight: gridSize.rowMinHeight,
    minHeight: gridSize.rowMinHeight,
    paddingTop: gridSize.cellPaddingY,
    paddingBottom: gridSize.cellPaddingY,
    paddingLeft: gridSize.cellPaddingX,
    paddingRight: gridSize.cellPaddingX,
    lineHeight: 1,
    overflow: "hidden",
    verticalAlign: "middle",
    boxSizing: "border-box",
    borderBottom: `1px solid var(--grid-border)`,
    ...extra,
  }
}

/** Root `<table>` — inherit admin grid font contract. */
export const appDataTableRootClass = cn(
  appDataTableBodyTypeClass,
  // Force cell chrome to grid size / Inter (parity ADG).
  "[&_[data-slot=table-cell]]:text-[length:var(--grid-font-size,12px)]",
  "[&_[data-slot=table-cell]]:leading-none",
  "[&_[data-slot=table-cell]]:font-[family-name:var(--font-inter),var(--font-sans),system-ui,sans-serif]",
  "[&_[data-slot=table-head]]:text-[length:var(--grid-font-size,12px)]",
  "[&_[data-slot=table-head]]:leading-[1.25]",
  "[&_[data-slot=table-head]]:font-semibold",
  "[&_[data-slot=table-head]]:font-[family-name:var(--font-inter),var(--font-sans),system-ui,sans-serif]"
)

/** Inline style fallback — same values MUI theme applies. */
export const appDataTableFontStyle = {
  fontFamily: gridFont.family,
  fontSize: `${gridFont.size}px`,
} as const
