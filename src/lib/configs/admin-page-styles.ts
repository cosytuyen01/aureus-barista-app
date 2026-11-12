/**
 * Shared admin page layout styles.
 * All admin list pages share the same structure: Shell → Toolbar → Grid (AppCard optional).
 * Change here → all admin pages update.
 */

import { adminTypography } from "@/lib/configs/admin-typography";
import { cn } from "@/lib/utils";

export { adminTypography } from "@/lib/configs/admin-typography";

/** App header bar — uses shell header tokens (not content canvas). */
export const shellHeaderBar =
  "bg-[var(--shell-header-background)] text-[var(--shell-header-foreground)] border-[var(--shell-header-border)]";

/** Icon buttons / search field on header — flat border line (Supabase-style, no elevation). */
export const shellHeaderControl = cn(
  "!text-[var(--shell-header-control-foreground)]",
  "!shadow-none transition-colors",
  "hover:!bg-[var(--shell-header-icon-hover-background)]",
  "hover:!text-[var(--shell-header-icon-hover-foreground)]",
);

/** AppCard header strip — one size for admin, white, and accent surfaces. */
export const cardHeaderStripPadding = "min-h-11 pl-3 pr-4 py-2 md:pl-4 md:pr-5 md:py-2";

/** Nested split-panel headers — tighter than page-level cards; pairs with h-8 toolbar. */
export const cardHeaderStripPaddingCompact = "min-h-9 pl-3 pr-4 py-1.5 md:pl-4 md:pr-5";

/** AppToolBar controls — search, selects, buttons share one height (see docs/design/form-system.md). */
export const toolbarControlHeight = "h-8 min-h-8 max-h-8";

/** Shared outline toolbar chrome — flat shadcn-style outline (no shadow). */
const toolbarBtnOutlineChrome = cn(
  "gap-1.5 rounded-lg border border-border bg-background text-foreground shadow-none",
  "transition-colors duration-150 ease-out motion-reduce:transition-none",
  "hover:bg-muted hover:text-foreground",
  "active:not-aria-[haspopup]:translate-y-px",
  "[&_svg]:text-[var(--color-toolbar-icon)]",
);

/** Neutral soft tile — bottom inspector close + overlay sheet/dialog dismiss. */
const overlayCloseButtonChrome = cn(
  "!rounded-md border border-[var(--color-neutral-border)] bg-[var(--color-neutral-soft)] text-[var(--color-neutral-text)] shadow-sm",
  "hover:border-[var(--color-danger-border)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger-text)]",
  "active:!translate-y-0 active:scale-100",
);

export const adminPageStyles = {
  /** Outer page wrapper */
  shell: "pb-1 h-full flex flex-col bg-shell-content",
  /** Horizontal inset when shell scroll has md:px-0 (showcase / doc pages, not fill-viewport grids). */
  shellContentInset: "px-4 md:px-5",

  /** PageHeader sizing overrides + rule under title row (border follows shell theme like AppCard headers). */
  header: `mt-[5px] border-b pb-2.5 mb-4 [&>div]:gap-1.5 sm:[&>div]:gap-2 [&_h1]:!text-sm [&_h1]:!font-bold [&_h1]:uppercase [&_h1]:!leading-5 [&_h1]:tracking-wide [&_h1]:text-foreground [&_nav]:text-xs [&_nav]:text-muted-foreground [&_ol]:text-xs`,

  /** Flat list shell — compact header; pairs with `toolbarFlatSpacing` on AppToolBar. */
  headerCompact:
    "!mb-0 !pt-0 !items-center [&>div]:items-center [&>div]:sm:items-center [&_h1]:mb-0 [&_nav]:leading-5",

  /** Gap header → toolbar on flat shell (header uses `!mb-0`; toolbar keeps tight `mb-1` below). */
  toolbarFlatSpacing: "mt-[10px] !mb-1",

  /**
   * AppCard `surface="admin"` — neutral shell card (list shells, grids). Tones follow `--card` / `--border`.
   */
  card: "rounded-lg border border-border bg-card shadow-sm",
  cardHeader: `relative flex items-center justify-between gap-2 rounded-t-xl border-b border-[var(--shell-card-header-border)] bg-[var(--shell-card-header-background)] ${cardHeaderStripPadding}`,
  /** Left accent bar — theme-aware (primary on light shells, sidebar accent on dark-pro). */
  cardHeaderIndicator:
    "pointer-events-none absolute top-2 bottom-2 left-0 w-1 rounded-r-sm bg-[var(--shell-card-header-indicator)] shadow-[2px_0_0_color-mix(in_srgb,var(--shell-card-header-indicator)_35%,transparent),0_0_10px_color-mix(in_srgb,var(--shell-card-header-indicator)_50%,transparent)]",

  /** AdminSheet header — shell card chrome + optional tone indicator via `AdminSheetHeader tone`. */
  adminSheetHeader:
    "relative shrink-0 gap-0 border-b border-[var(--shell-card-header-border)] bg-[var(--shell-card-header-background)] p-0 px-4 py-2 text-left text-[var(--shell-card-header-foreground)] md:px-5",
  /** AdminSheet footer — same family as header, slightly lighter toward body surface. */
  adminSheetFooter:
    "mt-0 shrink-0 gap-2 border-t border-[var(--shell-card-header-border)] bg-[color-mix(in_srgb,var(--shell-card-header-background)_65%,var(--card))] p-0 px-4 py-2 sm:flex-row sm:justify-end md:px-5",

  /** Section title inside AppCard — semantic foreground per shell theme. */
  cardTitle: `min-w-0 flex-1 text-sm font-semibold leading-5 text-[var(--shell-card-header-foreground)]`,
  cardTitleAccent: "min-w-0 flex-1 text-sm font-semibold leading-5 text-[var(--shell-card-header-accent-foreground)]",

  /**
   * AppCard `surface="accent"` — progress/violet tone for emphasis (alerts, featured blocks).
   * Mirrors `sheet-tone-styles` → `progress` / `violet`.
   */
  cardAccent:
    "rounded-lg border border-[var(--shell-card-accent-border)] bg-card shadow-md shadow-black/5 dark:shadow-black/30",
  cardHeaderAccent: `relative flex items-center justify-between gap-2 rounded-t-xl border-b border-[var(--shell-card-accent-border)] bg-[var(--shell-card-header-accent-background)] ${cardHeaderStripPadding}`,
  cardHeaderIndicatorAccent:
    "pointer-events-none absolute top-2 bottom-2 left-0 w-1 rounded-r-sm bg-[var(--color-progress-default)] shadow-[2px_0_0_color-mix(in_srgb,var(--color-progress-default)_35%,transparent),0_0_10px_color-mix(in_srgb,var(--color-progress-default)_50%,transparent)]",
  cardBody: "p-[15px]",

  /**
   * AppCard `surface="white"` — neutral dashboard/widget tone (aligns with `Card` primitive).
   */
  cardWhite:
    "rounded-lg border border-border bg-card shadow-sm transition-shadow duration-150 ease-out motion-reduce:transition-none hover:shadow-md",
  cardHeaderWhite: `relative flex items-center justify-between gap-2 rounded-t-xl border-b border-[var(--shell-card-header-border)] bg-[var(--shell-card-header-background)] ${cardHeaderStripPadding}`,
  cardHeaderWhiteCompact: `relative flex items-center justify-between gap-2 rounded-t-xl border-b border-[var(--shell-card-header-border)] bg-[var(--shell-card-header-background)] ${cardHeaderStripPaddingCompact}`,
  cardBodyWhite: "p-[15px]",

  /** Toolbar row */
  toolbar:
    "mb-2 flex w-full px-2 flex-wrap items-center justify-between gap-3 @max-5xl/shell-main:flex-nowrap @max-5xl/shell-main:gap-2",
  toolbarFilters:
    "flex min-w-0 flex-1 flex-wrap items-center gap-2 @max-5xl/shell-main:flex-nowrap @max-5xl/shell-main:gap-2 [&>*]:min-h-8 [&>*]:max-h-8",
  toolbarActions: "flex shrink-0 items-center gap-2",

  /** Wrapper for toolbar ComboboxSelect / Select — shares row evenly when shell frame is narrow. */
  toolbarFilterItem:
    "flex items-center @max-5xl/shell-main:min-w-0 @max-5xl/shell-main:flex-1 @max-5xl/shell-main:max-w-[9.5rem] [&>*]:h-8 [&>*]:min-h-8 [&>*]:max-h-8",

  /** Grid container wrapping AdminDataGrid */
  gridContainer:
    "admin-data-grid h-full min-w-0 overflow-hidden border border-border bg-shell-content shadow-inner",

  /** Search input inside toolbar — layout only; viền, không bóng. */
  searchInput: cn(
    toolbarControlHeight,
    "min-w-0 max-w-xl flex-1 py-0 text-xs leading-8 shadow-none transition-colors duration-150 hover:border-[var(--color-primary-border)] focus-visible:border-[var(--color-primary-border)] focus-visible:ring-ring/15 @max-5xl/shell-main:max-w-none @max-5xl/shell-main:min-w-[10rem] @max-5xl/shell-main:basis-0 @5xl/shell-main:min-w-[12rem]",
  ),

  /** Primary keyword search on toolbar — fixed moderate width (canonical list pattern). */
  toolbarPrimarySearch: cn(
    toolbarControlHeight,
    "w-60 min-w-0 max-w-[15rem] shrink-0 py-0 text-xs leading-8 shadow-none transition-colors duration-150 hover:border-[var(--color-primary-border)] focus-visible:border-[var(--color-primary-border)] focus-visible:ring-ring/15 @max-5xl/shell-main:w-52 @max-5xl/shell-main:max-w-[13rem]",
  ),

  /** Searchable project / scope picker on toolbar — wider than primary search. */
  toolbarProjectSelect: cn(
    toolbarControlHeight,
    "w-64 min-w-0 max-w-[16rem] shrink-0 rounded-md border border-border bg-card text-xs leading-8 shadow-none transition-colors duration-150 hover:border-[var(--color-primary-border)] focus-visible:border-[var(--color-primary-border)] focus-visible:ring-ring/15 @max-5xl/shell-main:w-56",
  ),

  /**
   * Select trong AppToolBar — ComboboxSelect, BadgeMultiSelect, CheckboxMultiSelect.
   * Trigger cố định h-8 · w-[12rem] · text-xs (cùng chiều cao searchInput).
   */
  selectTrigger: cn(
    toolbarControlHeight,
    "w-[12rem] min-w-0 shrink-0 rounded-md border border-border bg-card text-xs leading-8 shadow-none transition-colors duration-150 hover:border-[var(--color-primary-border)] focus-visible:border-[var(--color-primary-border)] focus-visible:ring-ring/15 @max-5xl/shell-main:w-full",
  ),

  /**
   * Input trong form field (sheet / FormField) — full width, không dùng `searchInput` (toolbar có `flex-1`).
   */
  formInput:
    "w-full min-w-0 border-border bg-card text-xs shadow-none transition-colors duration-150 hover:border-[var(--color-primary-border)] focus-visible:border-[var(--color-primary-border)] focus-visible:ring-ring/15",

  /**
   * Select trong form field (sheet / FormField) — full width, h-8 từ component default.
   * Không dùng `selectTrigger` (toolbar) trên form.
   */
  formSelectTrigger: "w-full",

  /** ComboboxSelect inside AdminFilterSheet — full width, same chrome as toolbar select. */
  filterSheetSelectTrigger: cn(
    toolbarControlHeight,
    "w-full min-w-0 rounded-md border border-border bg-card text-xs leading-8 shadow-none transition-colors duration-150 hover:border-[var(--color-primary-border)] focus-visible:border-[var(--color-primary-border)] focus-visible:ring-ring/15",
  ),

  /** Icon inside outline toolbar / sheet cancel buttons. */
  toolbarBtnIcon: "size-3.5 shrink-0 text-[var(--color-toolbar-icon)]",

  /** Icon inside primary toolbar / sheet submit buttons. */
  toolbarBtnPrimaryIcon: "size-3.5 shrink-0 text-[var(--color-toolbar-cta-fg)]",

  /** Inner icon wrap — neutral/cancel toolbar & sheet footer buttons (no tile bg). */
  toolbarBtnNeutralIconWrap: cn(
    "flex size-5 shrink-0 items-center justify-center text-[var(--color-neutral-text)]",
    "[&_svg:not([class*='size-'])]:size-3 [&_svg]:shrink-0",
  ),

  /** Inner icon wrap — primary/submit toolbar & sheet footer buttons (no tile bg). */
  toolbarBtnPrimaryIconWrap: cn(
    "flex size-5 shrink-0 items-center justify-center text-primary-foreground",
    "[&_svg:not([class*='size-'])]:size-3 [&_svg]:shrink-0",
  ),

  /** Inner icon wrap — danger/delete toolbar buttons (no tile bg). */
  toolbarBtnDangerIconWrap: cn(
    "flex size-5 shrink-0 items-center justify-center text-[var(--color-danger-text)]",
    "[&_svg:not([class*='size-'])]:size-3 [&_svg]:shrink-0",
  ),

  /** Inner icon wrap — outline/info toolbar buttons (no tile bg). */
  toolbarBtnInfoIconWrap: cn(
    "flex size-5 shrink-0 items-center justify-center text-[var(--color-primary-hover)]",
    "[&_svg:not([class*='size-'])]:size-3 [&_svg]:shrink-0",
  ),

  /** Icon-only sheet dismiss — anchored to sheet surface (custom header layouts). */
  overlaySheetCloseButtonClass: cn("absolute top-2 right-4 z-10 md:right-5", overlayCloseButtonChrome),

  /** Icon-only dismiss inside AdminSheetHeader — vertically centered in header row. */
  adminSheetHeaderCloseButtonClass: cn(
    "absolute top-1/2 right-4 z-10 -translate-y-1/2 md:right-5",
    overlayCloseButtonChrome,
  ),

  /** Icon-only dialog dismiss — neutral soft tile (top-right). */
  overlayDialogCloseButtonClass: cn("absolute top-2 right-2", overlayCloseButtonChrome),

  /** Toolbar base button sizing — h-8 aligns with searchInput / selectTrigger */
  toolbarBtn: cn(
    toolbarControlHeight,
    adminTypography.toolbarLabel,
    "shrink-0 px-3 transition-colors duration-150 ease-out",
    "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:shrink-0",
  ),

  /**
   * Icon-only toolbar buttons when the shell content frame (`@container/shell-main`) is narrower than desktop.
   * Container `@5xl` = 64rem (1024px), aligned with `designBreakpointsPx.desktopMin` — not viewport `lg`.
   * (Container `@lg` is only 32rem / 512px, so it must not be used here.)
   */
  toolbarBtnResponsiveIcon:
    "@max-5xl/shell-main:size-8 @max-5xl/shell-main:min-h-8 @max-5xl/shell-main:max-h-8 @max-5xl/shell-main:justify-center @max-5xl/shell-main:px-0 @max-5xl/shell-main:gap-0",

  /** Always icon-only toolbar button (e.g. refresh) — pair with `aria-label`. */
  toolbarBtnIconOnly:
    "size-8 min-h-8 max-h-8 shrink-0 justify-center gap-0 px-0",

  /** Pair with `toolbarBtnResponsiveIcon` on action labels. */
  toolbarBtnLabel: cn(adminTypography.toolbarLabel, "hidden @5xl/shell-main:inline"),

  /** Outline toolbar — white card bg (Filter, Refresh, Export, Cancel). Icon color from `tone`. */
  toolbarBtnOutline: toolbarBtnOutlineChrome,

  /** Alias — same chrome as `toolbarBtnOutline`. */
  toolbarBtnOutlineNeutral: toolbarBtnOutlineChrome,

  /** Outline toolbar — bulk delete / destructive secondary trên toolbar. */
  toolbarBtnOutlineDanger: cn(
    "gap-1.5 rounded-lg border border-[var(--color-toolbar-danger-border)] bg-[var(--color-toolbar-danger-bg)] text-[var(--color-toolbar-danger-fg)] shadow-none",
    "transition-colors duration-150 ease-out motion-reduce:transition-none",
    "hover:border-[var(--color-toolbar-danger-hover-border)] hover:bg-[var(--color-toolbar-danger-hover-bg)] hover:text-[var(--color-toolbar-danger-fg)]",
    "active:not-aria-[haspopup]:translate-y-px",
    "disabled:opacity-45 disabled:hover:bg-transparent",
    "[&_svg]:text-[var(--color-toolbar-danger-fg)]",
  ),

  /** Primary CTA button (add new, main action) */
  toolbarBtnPrimary: cn(
    adminTypography.toolbarCtaLabel,
    "rounded-lg border-0 bg-[var(--color-toolbar-cta-bg)] text-[var(--color-toolbar-cta-fg)] shadow-none",
    "transition-colors duration-150 ease-out motion-reduce:transition-none",
    "hover:bg-[var(--color-toolbar-cta-hover)]",
    "active:not-aria-[haspopup]:translate-y-px",
    "[&_svg]:text-[var(--color-toolbar-cta-fg)]",
  ),

  /** Wrapper for `renderRowActions` — centered icon group with consistent gap. */
  rowActionContainerClassName: cn(
    "flex w-full min-w-0 shrink-0 items-center justify-center gap-2",
    "opacity-70 transition-opacity duration-150 ease-out",
    "focus-within:opacity-100 group-hover/project-actions-row:opacity-100",
  ),

  /** Ghost icon buttons in AdminDataGrid row actions — tone-colored border matches icon (`variant="ghost"` + `tone`). */
  rowActionButtonClassName: cn(
    "size-6 shrink-0 !rounded-md border bg-transparent shadow-none [&_svg]:size-3",
    "transition-[background-color,color,box-shadow,transform,border-color] duration-150 ease-out motion-reduce:transition-none",
    "hover:shadow-md hover:-translate-y-px active:scale-[0.96] active:translate-y-0",
    "focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:ring-offset-0",
    "[&_svg]:transition-[transform,color,filter] [&_svg]:duration-150 [&_svg]:ease-out",
    "group-hover/button:[&_svg]:brightness-110 group-active/button:[&_svg]:brightness-95",
    "group-hover/button:[&_svg]:scale-110 group-active/button:[&_svg]:scale-95",
  ),

  /** Disabled row action — same icon/tone, reduced opacity. */
  rowActionButtonRestrictedClassName:
    "disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none disabled:hover:bg-transparent disabled:active:scale-100",

  /** Applied to `<tr>` when a row is checkbox-selected (MRT). */
  gridSelectedRowClass: "admin-grid-row-selected",
  /** Applied to `<tr>` when a row is focused (master-detail active / click-to-view). */
  gridFocusedRowClass: "admin-grid-row-focused",

  /**
   * ShellTabsStrip — TabsNav row between AppHeader and scrollable content.
   * Golden reference: `src/layouts/tabs-nav/shell-tabs-strip.tsx`.
   */
  shellTabsStrip: "shrink-0 bg-card",
  shellTabsStripInner:
    "mx-auto flex w-full max-w-[min(100%,118rem)] px-1 md:px-0",

  /**
   * TabsNav — working tabs on AdminPageShell (Compact Chrome / monochrome emphasis).
   * Trial: accent via lightness only (zinc-950 / zinc-100) — no chromatic primary.
   * Golden reference: `src/layouts/tabs-nav/TabsNav.tsx`.
   */
  tabsNavList: cn(
    "relative h-9! justify-start gap-0.5 rounded-none bg-transparent p-0",
    "w-full overflow-x-auto overflow-y-hidden",
    "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
  ),
  tabsNavListBaseline: "pointer-events-none absolute inset-x-0 bottom-0 border-b border-border",
  tabsNavSeparator: "my-2 h-4 w-px shrink-0 self-center bg-border/80",
  tabsNavTrigger: cn(
    "group/tab relative mb-px h-8! flex-none! shrink-0 gap-1 rounded-none border border-transparent px-2.5",
    "bg-transparent! shadow-none! transition-[color,background-color,box-shadow,border-color] duration-150",
    "hover:bg-muted/45 hover:text-foreground",
    // Active — lifted Chrome tab: gạch đen + wash zinc-100
    "data-active:z-20 data-active:-mb-px data-active:h-[33px]!",
    "data-active:rounded-t-sm",
    "data-active:border-border data-active:border-b-0!",
    "data-active:bg-shell-content!",
    "data-active:text-[var(--color-zinc-950)]",
    "data-active:shadow-[0_1px_0_0_color-mix(in_oklab,var(--color-zinc-100)_72%,var(--card)),0_2px_8px_color-mix(in_oklab,var(--color-zinc-950)_8%,transparent)]",
    "data-active:hover:bg-[color-mix(in_oklab,var(--color-zinc-100)_88%,var(--card))]!",
    // Gạch gần đen trên cùng
    "data-active:before:absolute data-active:before:inset-x-0 data-active:before:top-0 data-active:before:z-[1]",
    "data-active:before:h-[3px] data-active:before:rounded-t-xs data-active:before:bg-[var(--color-zinc-950)]",
    "data-active:before:content-['']",
    // Che gạch ngang baseline dưới tab active
    "data-active:after:absolute data-active:after:inset-x-0 data-active:after:bottom-[-1px] data-active:after:z-[2]",
    "data-active:after:h-[2px] data-active:after:bg-shell-content",
    "data-active:after:opacity-100 data-active:after:content-['']",
  ),
  tabsNavTriggerTitle:
    "max-w-[12.5rem] truncate text-xs leading-5 transition-colors",
  tabsNavTriggerTitleActive:
    "font-semibold text-[var(--color-zinc-950)]",
  tabsNavTriggerTitleInactive:
    "text-muted-foreground group-hover/tab:text-foreground",
  tabsNavCloseButton: cn(
    "ml-0.5 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded",
    "opacity-0 transition-all duration-150 group-hover/tab:opacity-100",
    "text-muted-foreground hover:bg-muted hover:text-foreground",
  ),
  tabsNavCloseButtonActive:
    "opacity-100 text-[var(--color-zinc-950)] hover:bg-destructive/10 hover:text-destructive",
  tabsNavPinIcon:
    "size-2.5 shrink-0 text-[var(--color-zinc-950)] opacity-80",
  tabsNavPendingBar:
    "pointer-events-none absolute inset-x-0 bottom-0 z-30 h-0.5 overflow-hidden bg-zinc-950/10",
  tabsNavPendingBarIndicator:
    "h-full w-full animate-pulse bg-[var(--color-zinc-950)] opacity-80",

  /**
   * Bottom inspector sheet — master-detail panel under AdminDataGrid (non-modal).
   * Golden reference: `src/features/projects/components/project-detail-sheet.tsx`.
   * Contract: `docs/design/bottom-inspector-sheet.md`.
   */
  bottomInspectorSheetContent:
    "flex flex-col gap-0 overflow-hidden rounded-t-xl border-t-2 border-t-[var(--color-primary-default)] p-0 shadow-[0_-12px_40px_rgba(0,0,0,0.14)] ring-1 ring-[var(--color-primary-border)]/30 sm:max-w-none",
  bottomInspectorSheetResizeHandle:
    "flex h-3 shrink-0 cursor-ns-resize touch-none items-center justify-center select-none border-b border-[var(--color-primary-border)]/40 bg-[var(--color-primary-soft)]/40",
  bottomInspectorSheetResizeGrip:
    "h-1 w-10 rounded-full bg-[var(--color-primary-default)]/35",
  bottomInspectorSheetHeader: cn(
    "relative shrink-0 gap-0 overflow-hidden border-b border-[var(--color-primary-border)]/45 p-0 px-4 py-2",
    "bg-[linear-gradient(90deg,var(--color-primary-soft)_0%,color-mix(in_srgb,var(--color-primary-soft)_50%,var(--card))_55%,var(--card)_100%)]",
  ),
  bottomInspectorSheetHeaderIndicator:
    "pointer-events-none absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-sm bg-[var(--shell-card-header-indicator)] shadow-[2px_0_0_color-mix(in_srgb,var(--shell-card-header-indicator)_35%,transparent),0_0_10px_color-mix(in_srgb,var(--shell-card-header-indicator)_50%,transparent)]",
  bottomInspectorSheetHeaderRow: "relative flex items-center gap-2 pl-1.5",
  bottomInspectorSheetHeaderMeta: "flex min-w-0 flex-1 flex-wrap items-center gap-2",
  bottomInspectorSheetHeaderActions: "relative flex shrink-0 items-center gap-1.5",
  /** Header icon — Sửa: filled primary, nổi trên gradient header */
  bottomInspectorSheetHeaderEditButton:
    "border-0 bg-[var(--color-primary-default)] text-white shadow-sm hover:brightness-110 active:scale-[0.96]",
  /** Header icon — Đóng: filled neutral */
  bottomInspectorSheetHeaderCloseButton: overlayCloseButtonChrome,
  bottomInspectorSheetHeaderIconTile:
    "flex size-7 shrink-0 items-center justify-center rounded-md border border-[var(--color-primary-border)]/70 bg-background/80 text-[var(--color-primary-hover)] shadow-sm",
  bottomInspectorSheetHeaderIconTileMuted:
    "flex size-7 shrink-0 items-center justify-center rounded-md border border-border/70 bg-background/60 text-muted-foreground",
  bottomInspectorSheetTitle: "min-w-0 truncate text-sm font-semibold leading-5 text-foreground",
  bottomInspectorSheetTitleCode: "text-[var(--color-primary-hover)]",
  bottomInspectorSheetBody: "flex min-h-0 flex-1 flex-col overflow-hidden bg-muted/20 px-4 py-2",
  bottomInspectorSheetTabList:
    "w-full shrink-0 justify-start gap-1 border-b border-border/60 bg-transparent p-0 group-data-horizontal/tabs:h-7",
  bottomInspectorSheetTabTrigger: cn(
    "h-7 px-2.5 text-xs leading-5",
    "data-active:text-[var(--color-primary-hover)] data-active:font-semibold",
    // Active: 3px primary bar on the list border; inactive areas keep 1px gray border-b
    "group-data-[variant=line]/tabs-list:data-active:after:!-bottom-[3px] group-data-[variant=line]/tabs-list:data-active:after:!h-[3px] group-data-[variant=line]/tabs-list:data-active:after:z-[1] group-data-[variant=line]/tabs-list:data-active:after:!rounded-full group-data-[variant=line]/tabs-list:data-active:after:!bg-[var(--color-primary-default)]",
  ),
  bottomInspectorSheetTabContent: "mt-0 min-h-0 flex-1 overflow-y-auto py-2 outline-none",
  bottomInspectorSheetContentTransition:
    "animate-in fade-in fill-mode-both duration-300 slide-in-from-bottom-1",

  /** Admin form sheet — close control slot styling. @deprecated Prefer `adminSheetHeaderCloseButtonClass`. */
  formSheetCloseSlotClass:
    "**:data-[slot=sheet-close]:top-1/2 **:data-[slot=sheet-close]:right-4 **:data-[slot=sheet-close]:-translate-y-1/2 **:data-[slot=sheet-close]:md:right-5 **:data-[slot=sheet-close]:rounded-md **:data-[slot=sheet-close]:border **:data-[slot=sheet-close]:border-[var(--color-neutral-border)] **:data-[slot=sheet-close]:bg-[var(--color-neutral-soft)] **:data-[slot=sheet-close]:text-[var(--color-neutral-text)] **:data-[slot=sheet-close]:shadow-sm **:data-[slot=sheet-close]:hover:bg-[color-mix(in_srgb,var(--color-neutral-soft)_65%,var(--color-neutral-border))] **:data-[slot=sheet-close]:hover:text-[var(--color-neutral-text)]",

  formSheetDeleteButtonClass: cn(
    adminTypography.toolbarLabel,
    "gap-1.5 rounded-[12px] bg-[var(--color-background-surface)] shadow-sm shadow-black/5",
    "border border-[var(--color-danger-border)] text-[var(--color-danger-text)] hover:border-[var(--color-danger-default)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger-text)]",
  ),

  formSheetSubmitButtonClass: cn(
    toolbarControlHeight,
    adminTypography.toolbarCtaLabel,
    "rounded-[12px] border-0 bg-primary px-4 text-primary-foreground shadow-sm hover:brightness-110 disabled:bg-[var(--color-disabled-background)] disabled:text-[var(--color-disabled-foreground)] disabled:shadow-none disabled:hover:brightness-100",
  ),

  formReadonlyFieldClass:
    "cursor-default bg-[var(--color-background-subtle)]/90 text-[var(--color-text-secondary)]",

  warningStatusText: "text-xs text-[var(--color-warning-text)]",
  dangerStatusText: "text-xs text-[var(--color-danger-text)]",
  requiredMark: "ml-1 text-[var(--color-danger-default)]",

  warningBanner:
    "rounded-lg border border-[var(--color-warning-border)] bg-[var(--color-warning-soft)] px-4 py-3",
  warningBannerCompact:
    "border-b border-[var(--color-warning-border)] bg-[var(--color-warning-soft)] px-4 py-2 text-xs text-[var(--color-warning-text)]",

  dangerBanner:
    "flex flex-col items-center justify-center space-y-3 rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-soft)] p-6 text-center",

  confirmDialogDestructiveIconWrap:
    "mb-5 flex size-14 items-center justify-center rounded-full bg-[var(--color-danger-soft)] shadow-[0_0_20px_color-mix(in_srgb,var(--color-danger-default)_15%,transparent)]",
  confirmDialogDestructiveIcon: "size-6 text-[var(--color-danger-default)]",
  confirmDialogInfoIconWrap:
    "mb-5 flex size-14 items-center justify-center rounded-full bg-[var(--color-primary-soft)] shadow-[0_0_20px_color-mix(in_srgb,var(--color-primary-default)_15%,transparent)]",
  confirmDialogInfoIcon: "size-6 text-[var(--color-primary-default)]",
  confirmDialogCancelButton:
    "flex-1 border-transparent bg-[var(--color-neutral-soft)] font-medium text-[var(--color-neutral-text)] hover:bg-[var(--color-neutral-border)]",
} as const;
