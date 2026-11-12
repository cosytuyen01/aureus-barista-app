# Table Hook Pattern

> **KHÔNG CÒN ÁP DỤNG**
> Tài liệu này mô tả `useAdminTable` + `AdminDataGrid` trên nền Material React Table — cả ba đều **không tồn tại** trong repo, và `material-react-table`/`@mui/material` không có trong `package.json`.
> Giữ lại chỉ để tra cứu quy ước cũ. Mẫu bảng đang dùng: `src/features/app/users/hooks/use-users-table.tsx` (nền `useTableCore` + `DataTable`); component action tương ứng hiện nay là `ActionsButton` (`src/components/general/actions-button.tsx`, export mặc định).


## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [File structure](#2-file-structure)
3. [Hook API](#3-hook-api)
4. [renderRowActions — ButtonAction Pattern](#4-renderrowactions--buttonaction-pattern)
4b. [Note Confirm Flow (needsNote)](#4b-note-confirm-flow-needsnote)
5. [Actions — Inline vs openModal](#5-actions--inline-vs-openmodal)
6. [Conditional Actions](#6-conditional-actions)
7. [Example: Simple Module (2 actions)](#7-example-simple-module-2-actions)
8. [Example: Complex Module (5 actions)](#8-example-complex-module-5-actions)
9. [Common Mistakes](#9-common-mistakes)

---

## 1. Tổng quan

Table hook là bridge giữa TanStack Query data và `useAdminTable`. Định nghĩa columns, cell renderers, và row actions.

**Mục tiêu:**
- Tách columns definition ra khỏi screen
- Row actions nhất quán qua `ButtonActions` (preset) + `ActionItem[]`
- Mutations handled đúng cách — inline cho simple actions, `openModal` cho edit sheet

---

## 2. File Structure

```
src/features/<area>/
├── hooks/
│   ├── use-*-query.ts          # TanStack Query hooks
│   └── use-*-table.tsx        # THIS FILE — MRT table definition
```

---

## 3. Hook API

```typescript
type UseModuleTableArgs = {
  data: Module[];
  totalCount: number;
  // Optional — only when needed
  pagination?: MRT_PaginationState;
  onRowClick?: (row: Module) => void;
  selectedRowId?: string | null;
};
```

**Args principles:**
- `data` + `totalCount` — bắt buộc, table rows
- `pagination` — chỉ khi screen tự control pagination state
- `onRowClick` + `selectedRowId` — chỉ khi dùng Master-Detail pattern

**KHÔNG truyền callbacks như `onEdit`, `onDelete` từ screen** — table hook lấy `openModal` trực tiếp từ store context.

### Dual-mode bắt buộc: paginated + infinite

Mọi module dùng admin table phải hỗ trợ **cả 2 mode** qua `mode: "paginated" | "infinite"` + optional `infinite` config:

```typescript
type UseModuleTableArgs = {
  data: Module[];
  totalCount: number;
  pagination?: MRT_PaginationState;
  onPaginationChange?: OnChangeFn<MRT_PaginationState>;
  onRowClick?: (row: Module) => void;
  selectedRowId?: string | null;

  /**
   * "paginated" (default) — giữ MRT pagination toolbar.
   * "infinite" — wire virtualization + scroll listener để load page khi scroll bottom.
   */
  mode?: "paginated" | "infinite";
  isLoading?: boolean;

  /**
   * Required khi `mode === "infinite"`.
   * Caller build từ `useXxxInfiniteList` result qua composite `useXxxListData`.
   */
  infinite?: Omit<InfiniteConfig<Module>, "rowVirtualizerInstanceRef"> & {
    rowVirtualizerInstanceRef: MutableRefObject<any>;
  };
};
```

**Default mode = `infinite`** khi `settings.applied.enableInfiniteScroll === true` (default bật trong `defaultXxxTableSettings`). Screen resolve `enableInfinite` từ `useAdminTableSettings` rồi truyền vào composite hook.

**Implementation rule** trong `useXxxTable`:

```typescript
return useAdminTable<Module>({
  columns,
  data,
  rowCount: totalCount,
  getRowId: (row) => String(row.id),
  localization,

  // ── Paginated mode ──────────────────────────────────────────
  enableBottomToolbar: mode === "paginated",
  enablePagination: mode === "paginated",
  manualPagination: mode === "paginated",
  onPaginationChange: mode === "paginated" ? onPaginationChange : undefined,

  // ── Infinite mode ────────────────────────────────────────────
  ...(mode === "infinite" && infinite
    ? {
      enableRowSelection: tableSettings.showMultiRowSelection,
      infinite: {
        totalRowCount: infinite.totalRowCount,
        hasNextPage: infinite.hasNextPage,
        isFetchingNextPage: infinite.isFetchingNextPage,
        rowVirtualizerInstanceRef: infinite.rowVirtualizerInstanceRef,
        fetchMoreOnBottomReached: infinite.fetchMoreOnBottomReached,
      },
    }
    : {}),
  // ...
});
```

### `useXxxListData` — composite hook (bắt buộc)

Composite hook gộp paginated + infinite query thành 1 unified shape. Screen chỉ consume 1 hook → tránh duplicate logic merge items/totalCount.

```typescript
// hooks/use-{module}-list-data.ts
type UseModuleListDataResult = {
  items: Module[];
  totalCount: number;
  isLoading: boolean;
  isFetching: boolean;
  /** Đang hiện data của key trước (`keepPreviousData`) — `useListEmptyState` cần. */
  isPlaceholderData: boolean;
  refetch: () => void;
  infinite: null | {
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => void;
  };
};

export function useModuleListData(
  apiParams: ModuleListParams,
  enableInfinite: boolean,
): UseModuleListDataResult {
  const paginated = useModuleList(apiParams, { enabled: !enableInfinite });
  const infinite = useModuleInfiniteList(apiParams, { enabled: enableInfinite });

  if (enableInfinite) {
    const items = infinite.data?.pages.flatMap((p) => p.items) ?? [];
    const totalCount = infinite.data?.pages[0]?.totalCount ?? 0;

    return {
      items,
      totalCount,
      isLoading: infinite.isLoading,
      isFetching: infinite.isFetching,
      isPlaceholderData: infinite.isPlaceholderData,
      refetch: infinite.refetch,
      infinite: {
        hasNextPage: infinite.hasNextPage ?? false,
        isFetchingNextPage: infinite.isFetchingNextPage,
        fetchNextPage: infinite.fetchNextPage,
      },
    };
  }

  return {
    items: paginated.data?.items ?? [],
    totalCount: paginated.data?.totalCount ?? 0,
    isLoading: paginated.isLoading,
    isFetching: paginated.isFetching,
    isPlaceholderData: paginated.isPlaceholderData,
    refetch: paginated.refetch,
    infinite: null,
  };
}
```

**Usage tại screen**:

```typescript
const list = useModuleListData(apiParams, enableInfinite);
const { items, totalCount, isLoading, isFetching, refetch, infinite } = list;
```

### Empty state: rỗng thật vs rỗng do lọc (bắt buộc với màn có filter)

Hai kiểu rỗng, hai chỗ render khác nhau:

| Kiểu | Điều kiện | Render |
|---|---|---|
| Rỗng thật | tải xong, không placeholder, `totalItem === 0`, không lọc | Screen thay cả màn bằng `EmptyState` + CTA thêm mới |
| Rỗng do lọc | đang lọc, list rỗng | List giữ toolbar; `DataTable emptyState` / `InfiniteScroller emptyState` = `<FilteredEmptyState onClearFilters>` |

Thay cả màn khi đang lọc = mất toolbar, người dùng hết đường sửa từ khoá.

```typescript
// schemas/{module}-filter-schema.ts — key nào tính là "lọc" + patch khi xoá lọc
export const moduleClearedFilters = {
  keyword: "",
  roleId: "",
} satisfies ModuleFiltersPatch

// screens/{module}-list-screen.tsx — gọi TRƯỚC mọi early return
const listEmpty = useListEmptyState({
  list,
  clearedFilters: moduleClearedFilters,
  filters,
  onFiltersChange: handleFiltersChange,
})
if (listEmpty.isEmpty) return <EmptyState variant="list" ... />
<ModuleListDesktop onClearFilters={listEmpty.clearFilters} ... />

// components/{module}-list-desktop.tsx
<DataTable
  table={table}
  emptyState={
    onClearFilters && <FilteredEmptyState onClearFilters={onClearFilters} />
  }
/>
<SearchInput value={keyword} onChange={handleKeywordChange} />
```

- `useListEmptyState` (`@/hooks/use-list-empty-state`) dùng `isPlaceholderData`, không dùng `!isFetching`: vừa xoá lọc thì kết quả rỗng cũ còn giữ làm placeholder → nếu không chặn sẽ chớp "chưa có dữ liệu".
- `clearFilters` là `undefined` khi không lọc → truyền thẳng làm `onClearFilters`.
- `FilteredEmptyState` (`@/components/data-display`) mặc định copy `common.filteredEmpty.*` + `common.clearFilters` — không thêm key `noMatch` riêng cho module.
- `SearchInput value={keyword}` (không phải `defaultValue`): ô tự theo khi URL đổi từ ngoài (nút xoá lọc, back/forward), và không bắn lại `onChange` cho giá trị đã khớp — không cần tự chặn `next !== keyword`.

### `useXxxInfiniteList` — `useInfiniteQuery` wrapper (bắt buộc)

```typescript
// hooks/use-{module}-query.ts
export function useModuleInfiniteList(
  apiParams: InfiniteListParams,
  options?: { enabled?: boolean },
) {
  return useInfiniteQuery({
    queryKey: moduleKeys.infiniteList({
      ...apiParams,
      pageNumber: 1,
      pageSize: INFINITE_PAGE_SIZE,
    }),
    queryFn: ({ pageParam = 1 }) =>
      moduleServices.list({ ...apiParams, pageNumber: pageParam, pageSize: INFINITE_PAGE_SIZE }),
    getNextPageParam: (lastPage) =>
      lastPage.pageIndex + 1 < lastPage.totalPages ? lastPage.pageIndex + 2 : null,
    initialPageParam: 1,
    enabled: options?.enabled ?? false,
    staleTime: STALE_TIME,
  });
}
```

**Quy tắc**:
- `INFINITE_PAGE_SIZE` constant đặt trong `hooks/use-{module}-query.ts` hoặc `lib/*-table-settings.ts`.
- `enabled: false` mặc định — composite hook mới bật/tắt dựa `enableInfinite`.
- Query key tách hẳn khỏi `list()` qua `infiniteList()` để tránh cache collision.

### `lib/*-table-settings.ts` — bắt buộc cho dual-mode

File `lib/{module}-table-settings.ts` gom tất cả logic build settings + reconcile + builders. Bắt buộc cho mọi module dùng `useAdminTable`.

**Export bắt buộc** (12 helper):

```typescript
// lib/module-table-settings.ts
export type ModuleTableSettings = {
  // Required by useAdminTableSettings contract
  columnOrder: string[];
  columnVisibility: Record<string, boolean>;
  columnSizing: Record<string, number>;
  columnPinning: { left: string[]; right: string[] };
  showMultiRowSelection: boolean;
  showSummaryFooter: boolean;
  enableInfiniteScroll: boolean;  // ← bắt buộc cho dual-mode
};

// Defaults — enableInfiniteScroll BẬT mặc định
export const defaultModuleTableSettings: ModuleTableSettings = {
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
  showMultiRowSelection: false,
  showSummaryFooter: false,
  enableInfiniteScroll: true,  // ← canonical
};

// Reconcile localStorage ↔ defaults
export function reconcileModuleTableSettings(
  raw: unknown,
  fallback: ModuleTableSettings = defaultModuleTableSettings,
): ModuleTableSettings;

// Filter out display-only columns khi user resize
export function filterModuleDataColumnSizing(sizing: Record<string, number>);

// Builders cho MRT state
export function buildModuleMrtColumnOrder(settings: ModuleTableSettings): string[];
export function buildModuleMrtColumnSizing(settings: ModuleTableSettings): Record<string, number>;
export function buildModuleColumnVisibility(settings: ModuleTableSettings): Record<string, boolean>;
export function buildModuleColumnPinning(settings: ModuleTableSettings): { left: string[]; right: string[] };

// I18n + UI helpers
export function buildModuleTableSettingsLabels(dict: Dict): Record<string, string>;
export function buildModuleLayoutColumns(dict: Dict, sc: Dict): LayoutColumn[];
export function buildModuleLockedColumns(dict: Dict, showMultiRowSelection: boolean): {
  left: string[];
  right: string[];
};
export function buildModuleDefaults(): ModuleTableSettings;
```

**Optional helpers** (bảng settings theo module dùng):
- `moduleTableSettingsEqual` — shallow compare
- `countNonDefaultModuleTableSettings` — đếm setting khác default

**Quy tắc `enableInfiniteScroll`**:
- Default = `true` trong `defaultXxxTableSettings`.
- `reconcileXxxTableSettings` phải handle missing field (legacy localStorage cũ chưa có) → set về `true`.
- Screen phải check `settings.isHydrated` trước khi dùng `enableInfiniteScroll` (tránh double fetch khi localStorage ghi đè default).

---

## 4. renderRowActions — ButtonActions Preset Pattern

### ButtonActions Preset Pattern

Dùng `ButtonActions` (plural) với `preset` prop thay vì `ButtonAction` (singular) map.

```typescript
import ButtonActions, { type ActionItem } from "@/components/button/button-actions";

renderRowActions: ({ row }) => {
  const entity = row.original;
  const items: ActionItem[] = [
    { preset: "EDIT", onClick: (_note) => openModal("EDIT", entity) },
    { preset: isActive ? "DEACTIVATE" : "REACTIVATE", onClick: (_note) => changeStatus.mutate(...) },
    { preset: "DELETE", onClick: (_note) => deleteEntity.mutate(entity.id) },
  ];

  return (
    <ButtonActions
      items={items}
      name="ModuleName"
      entityData={{ id: entity.id, name: entity.name }}
      isLoading={deleteEntity.isPending || changeStatus.isPending}
    />
  );
},
```

### Preset Values

`preset: "EDIT" | "DELETE" | "DEACTIVATE" | "REACTIVATE" | "LOCK" | "UNLOCK" | "DEFAULT"`

### ActionItem Interface

```typescript
export interface ActionItem {
    preset: ActionPreset;
    title?: string;
    icon?: LucideIcon;
    variant?: ActionVariant;
    state?: AlertStateType;
    enabled?: boolean;
    /** Callback — note param chỉ có meaning khi needsNote=true */
    onClick?: (note?: string) => void;
    showTitle?: boolean;
    confirm?: ActionConfirm;
    /** Opt-in: render NoteConfirmDialog thay vì AlertDialogStatus */
    needsNote?: boolean;
    noteLabel?: string;
    noteRequired?: boolean;
    className?: string;
}
```

### ButtonActions Props

| Prop | Type | Description |
|------|------|-------------|
| `items` | `ActionItem[]` | Array of action items with preset |
| `name` | `string` | Entity name for confirm dialogs |
| `entityData` | `{ id, name }` | Entity info for logging/tracking |
| `isLoading` | `boolean` | Disable all actions when true |

### Note Confirm Flow (needsNote)

Khi action cần user nhập lý do trước khi confirm (VD: DEACTIVATE/REACTIVATE với API có `reason` field):

```typescript
const items: ActionItem[] = [
  { preset: "EDIT", onClick: (_note) => openModal("EDIT", entity) },
  {
    preset: isActive ? "DEACTIVATE" : "REACTIVATE",
    needsNote: true,                          // ← render NoteConfirmDialog
    noteLabel: d.reasonLabel,                  // ← custom label (optional)
    noteRequired: false,                        // ← default false
    onClick: (note) => changeStatus.mutate({
      id: entity.id,
      payload: { isActive: !isActive, reason: note ?? undefined },
    }),
  },
];
```

**Dialog routing:**
- `needsNote=true` → `NoteConfirmDialog` (textarea for reason)
- `preset.needsConfirm=true` (LOCK, DELETE, DEACTIVATE, REACTIVATE, CANCEL, APPROVE) → `AlertDialogStatus` (simple confirm)
- Neither → direct callback

**i18n keys cần thêm** trong `dict.system.common.actions`:
- `noteLabel`: "Lý do" / "Reason"
- `notePlaceholder`: "Nhập lý do..." / "Enter reason..."

**Khi nào dùng:**
- API có `reason` field trong payload (VD: `PATCH /api/v1/system-actions/{id}/status`)
- Cần audit trail cho action
- DEACTIVATE, REACTIVATE, CANCEL, APPROVE thường cần note

---

## 5. Actions — Inline vs openModal

| Action Type | Implementation | Khi nào |
|------------|---------------|----------|
| **Simple mutation** | Inline `mutation.mutate()` hoặc `preset` | Tất cả actions (Edit, Delete, Activate, Deactivate, etc.) |
| **Navigation** | `openModal("EDIT", entity)` | Edit sheet, view detail |

**Nguyên tắc:**
- Tất cả actions dùng `preset` prop — ButtonActions tự resolve confirm dialog
- `openModal("EDIT", entity)` cho edit action (mở sheet) — truyền `dataEntity` vào store
- KHÔNG cần truyền `onEdit`, `onDelete` props vào hook — hook tự gọi store

---

## 6. Conditional Actions

Dùng `if/else` để push items:

```typescript
const items: ActionItem[] = [
  { preset: "EDIT", onClick: (_note) => openModal("EDIT", entity) },
  {
    preset: isActive ? "DEACTIVATE" : "REACTIVATE",
    onClick: (_note) =>
      changeStatus.mutate({
        id: entity.id,
        payload: { isActive: !isActive },
      }),
  },
  { preset: "DELETE", onClick: (_note) => deleteEntity.mutate(entity.id) },
];
```

**Note:** Gom DEACTIVATE/REACTIVATE thành 1 item với ternary preset — áp dụng khi module có cặp hành động trạng thái theo `PRESET_CONFIG`

---

## 7. Example: Simple Module (2 actions)

Simple module — Edit + Delete:

```typescript
// hooks/use-{module}-table.tsx
"use client";

import { useMemo } from "react";
import { type MRT_ColumnDef, type MRT_TableInstance } from "material-react-table";
import { MRT_Localization_EN } from "material-react-table/locales/en";
import { MRT_Localization_VI } from "material-react-table/locales/vi";
import { GridEmptyState } from "@/components/data-display/grid-empty-state";
import { StatusBadge } from "@/components/data-display/status-badge";
import ButtonActions, { type ActionItem } from "@/components/button/button-actions";
import { useAdminTable } from "@/lib/hooks/use-admin-table";
import { useT } from "@/lib/i18n/context";
import type { Module } from "../types/module";
import { useModuleContext } from "../stores/module-store";
import { useDeleteModule } from "./use-{module}-query";

type UseModuleTableArgs = {
  data: Module[];
  totalCount: number;
};

export function useModuleTable({ data, totalCount }: UseModuleTableArgs): MRT_TableInstance<Module> {
  const { dict, locale } = useT();
  const d = dict.system.{moduleName};
  const sc = dict.system.common;

  const localization = locale === "en" ? MRT_Localization_EN : MRT_Localization_VI;

  const openModal = useModuleContext((s) => s.openModal);
  const deleteModule = useDeleteModule({});

  const columns = useMemo<MRT_ColumnDef<Module>[]>(() => [
    { accessorKey: "code", header: d.code, size: 140, minSize: 100 },
    {
      accessorKey: "name",
      header: d.name,
      size: 220,
      minSize: 150,
      grow: true,
      Cell: ({ cell }) => (
        <span className="block whitespace-nowrap text-xs font-semibold text-foreground">
          {cell.getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: "isActive",
      header: sc.status,
      size: 110,
      minSize: 90,
      Cell: ({ cell }) => {
        const v = cell.getValue<boolean>();
        return <StatusBadge status={v ? "active" : "inactive"} label={v ? sc.active : sc.inactive} />;
      },
    },
  ], [d, sc]);

  return useAdminTable<Module>({
    columns,
    data,
    rowCount: totalCount,
    getRowId: (row) => String(row.id),
    localization,
    manualPagination: true,
    initialState: {
      columnPinning: { left: ["code", "name"], right: ["mrt-row-actions"] },
      showGlobalFilter: false,
    },
    renderEmptyRowsFallback: () => <GridEmptyState title={sc.empty} />,
    renderRowActions: ({ row }) => {
      const entity = row.original;

      const items: ActionItem[] = [
        { preset: "EDIT", onClick: (_note) => openModal("EDIT", entity) },
        { preset: "DELETE", onClick: (_note) => deleteModule.mutate(entity.id) },
      ];

      return (
        <ButtonActions
          items={items}
          name="{ModuleName}"
          entityData={{ id: entity.id, name: entity.name }}
          isLoading={deleteModule.isPending}
        />
      );
    },
  });
}
```

---

## 8. Complex Module Pattern

For modules with 5+ actions (e.g., accounts with lock/unlock, reset password), apply the same ButtonActions preset pattern:

```typescript
renderRowActions: ({ row }) => {
  const entity = row.original;
  const items: ActionItem[] = [
    { preset: "EDIT", onClick: (_note) => openModal("EDIT", entity) },
    { preset: isActive ? "DEACTIVATE" : "REACTIVATE", onClick: (_note) => changeStatus.mutate(...) },
    // ... more presets
    { preset: "DELETE", onClick: (_note) => deleteEntity.mutate(entity.id) },
  ];

  return (
    <ButtonActions
      items={items}
      name="EntityName"
      entityData={{ id: entity.id, name: entity.name }}
      isLoading={...}
    />
  );
},
```

See Section 4 for preset values.

---

## 9. Common Mistakes

### ❌ Raw Tooltip + Button thay vì ButtonActions

```typescript
// ❌ SAI — verbose, không nhất quán
<Tooltip>
  <TooltipTrigger render={(p) => (
    <Button {...p} tone="edit" onClick={(e) => { p.onClick?.(e); onEdit(row.original); }}>
      <Pencil />
    </Button>
  )} />
  <TooltipContent>{sc.actionEdit}</TooltipContent>
</Tooltip>

// ✅ ĐÚNG — ButtonActions preset
{ preset: "EDIT", onClick: (_note) => openModal("EDIT", entity) }
```

### ❌ Truyền callbacks từ screen vào hook

```typescript
// ❌ SAI — screen phải mount dialog, hook nên gọi store trực tiếp
const table = useAccountsTable({
  data: items,
  totalCount,
  onEdit: handleEdit,        // không cần
  onDelete: handleDelete,    // không cần
});

// ✅ ĐÚNG — hook tự gọi store
const openModal = useAccountsContext((s) => s.openModal);
```

### ❌ Conditional items không push vào array

```typescript
// ❌ SAI — không push, action bị mất
if (entity.isActive) {
  // forgot to push
}

// ✅ ĐÚNG
if (entity.isActive) {
  items.push({ id: "DEACTIVATE", ... });
} else {
  items.push({ id: "ACTIVATE", ... });
}
```

### ❌ Dùng ButtonAction (singular) thay vì ButtonActions (preset)

```typescript
// ❌ SAI — dùng ButtonAction map
{items.map((action) => (
  <ButtonAction key={action.id} action={action} />
))}

// ✅ ĐÚNG — dùng ButtonActions với preset
<ButtonActions
  items={items}
  name="EntityName"
  entityData={{ id: entity.id, name: entity.name }}
  isLoading={...}
/>
```

### ❌ Import sai Button component

```typescript
// ❌ SAI
import ButtonAction, { type ActionItem } from "@/components/button/button-action";

// ✅ ĐÚNG
import ButtonActions, { type ActionItem } from "@/components/button/button-actions";
```

### ❌ Dùng standalone dialog thay vì needsNote

```typescript
// ❌ SAI — tách dialog riêng, state riêng trong screen
const [statusTarget, setStatusTarget] = useState(null);
const [reason, setReason] = useState("");
// ... render SystemActionStatusDialog separately

// ✅ ĐÚNG — dùng needsNote, ButtonActions tự render đúng dialog
{
  preset: "DEACTIVATE",
  needsNote: true,
  onClick: (note) => updateStatus({ id, reason: note }),
}
```

---

## Checklist

```
□ Dùng ButtonActions + ActionItem[] (preset) cho renderRowActions
□ ActionItem dùng preset prop (EDIT, DELETE, DEACTIVATE, etc.)
□ name, entityData, isLoading props truyền đầy đủ vào ButtonActions
□ Inline mutations cho simple actions (activate/deactivate/lock/unlock)
□ openModal("EDIT", entity) cho edit action
□ KHÔNG truyền onEdit/onDelete props từ screen
□ Conditional actions push vào array, không mutate JSX
```
