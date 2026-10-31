/**
 * Compact typography contract for data-dense admin UI.
 * Prefer these tokens over arbitrary px (e.g. text-xs).
 */

import { cn } from "@/lib/utils";

export const adminTypography = {
  /** Admin list page title — PageHeader inside AdminPageShell */
  pageTitle: "text-sm font-bold uppercase leading-5 tracking-wide text-foreground",
  /** AppCard / CardTitle / SheetSectionCard section headers */
  sectionTitle: "text-sm font-semibold leading-5 text-foreground",
  /** Default portal page title (non-admin shell) */
  portalPageTitle: "text-lg font-semibold leading-7 text-foreground",
  /** Dialog / Sheet titles */
  overlayTitle: "font-heading text-sm font-semibold leading-5 text-foreground",
  /** Primary UI copy */
  body: "text-sm font-normal leading-5 text-foreground",
  bodyMuted: "text-sm font-normal leading-5 text-muted-foreground",
  /** Labels, grid, breadcrumb, badge, toolbar meta */
  meta: "text-xs font-normal leading-4 text-muted-foreground",
  metaMedium: "text-xs font-medium leading-4 text-foreground",
  metaSemibold: "text-xs font-semibold leading-4 text-foreground",
  /** Sidebar section labels, table group headers */
  metaUpper: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
  metaUpperWide: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
  /** Toolbar outline / neutral actions — 12px, h-8 controls */
  toolbarLabel: "text-xs font-medium leading-4",
  /** Toolbar primary CTA — same 12px, semibold for hierarchy without larger size */
  toolbarCtaLabel: "text-xs font-semibold leading-4",
  /** Dense tables (HTML + MRT) header row — 12px, lh 1.25, sentence case */
  tableHeader: "text-xs font-semibold normal-case leading-[1.25] tracking-normal text-foreground",
  /** @deprecated Use `tableHeader` */
  tableHeaderDetail: "text-xs font-semibold normal-case leading-[1.25] tracking-normal text-foreground",
  /** MRT aligns to 12px via gridFont — specimen class */
  gridCell: "text-xs font-normal leading-4 text-foreground",
  /** KPI widgets */
  kpiValue: "text-xl font-bold tabular-nums text-foreground",
  kpiLabel: "text-sm font-medium text-muted-foreground",
  kpiDelta: "text-xs font-normal tabular-nums text-muted-foreground",
  /** Empty / marketing (still compact vs legacy 2xl/3xl) */
  displayTitle: "font-heading text-xl font-semibold leading-8 text-foreground md:text-2xl",
  /** Code snippets in admin UI */
  mono: "font-mono text-xs font-normal leading-4",
} as const;

/** Base 12px cell — MRT, AdminHtmlTable, shadcn Table body (single dense tier). */
export const adminGridCellTextClass = adminTypography.gridCell;

/** Semantic column roles for MRT / admin grid body cells. */
export type AdminGridCellRole =
  | "default"
  | "code"
  | "title"
  | "subtitle"
  | "meta"
  | "date"
  | "numeric"
  | "money";

export type AdminGridCellLayout = "truncate" | "nowrap" | "inline";

const GRID_CELL_BY_ROLE: Record<AdminGridCellRole, string> = {
  default: adminTypography.gridCell,
  code: cn(adminTypography.mono, "font-medium tabular-nums text-muted-foreground"),
  title: cn(adminTypography.metaSemibold, "tracking-tight text-foreground"),
  subtitle: adminTypography.metaMedium,
  meta: adminTypography.meta,
  date: cn(adminTypography.meta, "tabular-nums"),
  numeric: "text-xs font-normal tabular-nums leading-4 text-foreground",
  money: "text-xs font-normal tabular-nums leading-4 text-foreground text-right",
};

const GRID_CELL_LAYOUT: Record<AdminGridCellLayout, string> = {
  truncate: "block truncate",
  nowrap: "block whitespace-nowrap",
  inline: "inline-block max-w-full truncate",
};

/** Class names for admin grid cell text — use instead of ad-hoc text-* in column Cell renderers. */
export function adminGridCellClass(
  role: AdminGridCellRole = "default",
  layout: AdminGridCellLayout = "truncate",
): string {
  return cn(GRID_CELL_LAYOUT[layout], GRID_CELL_BY_ROLE[role]);
}
