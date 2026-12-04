# Module Architecture Design Pattern

> **Trạng thái (cập nhật 2026-11-01 — app chạy TanStack Start)**
> Không còn Server Component hay `"use client"`: route file trong `src/routes/` chỉ ghép screen; code server đặt trong `server/` của module (`createServerFn`) hoặc file `*.server.ts`.
> Module tham chiếu sống hiện tại là **`src/features/app/users/`** — module mẫu duy nhất của template, mọi ví dụ chạy thật đều trỏ về đây.
> Repo **không dùng** Material React Table / MUI. Bảng dữ liệu dựng bằng `components/ui/table.tsx` + `@tanstack/react-table`.
> Các tên `AdminPageShell` / `AdminDataGrid` / `useAdminTable` / `ButtonActions` gặp trong ví dụ là hệ admin của **repo cũ** — template hiện dùng `AppContentShell` + `DataTable` + `useTableCore` + `ActionsButton` (xem `reuse-catalog.md`).
> URL state dùng **`useSearchStates`** (`src/lib/url-state/use-search-state.ts`, trên search params của TanStack Router) thay cho `useURLState`. Phân trang thống nhất `pageNumber` **1-based** (`src/types/pagination.ts`).
> Xem thêm §Mock chuẩn ở cuối tài liệu.


## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Hai Layout Pattern](#2-hai-layout-pattern)
3. [Cấu trúc thư mục bắt buộc](#3-cấu-trúc-thư-mục-bắt-buộc)
4. [File bắt buộc & Optional](#4-file-bắt-buộc--optional)
5. [Stores / Zustand](#5-stores--zustand)
6. [Service Layer](#6-service-layer)
7. [React Query Hooks](#7-react-query-hooks)
8. [Screen Component](#8-screen-component)
9. [Zod Schemas](#9-zod-schemas)
10. [Constants](#10-constants)
11. [Types](#11-types)
12. [Components](#12-components)
13. [AdminFilters Compound Component](#13-adminfilters-compound-component)
14. [ButtonRefresh Component](#14-buttonrefresh-component)
15. [Shared Utilities](#15-shared-utilities)
16. [Checklist](#16-checklist)

---

## 1. Tổng quan

### Nguyên tắc cốt lõi

- **Mỗi module là một bounded context** — không chia sẻ store/hook/service với module khác
- **Store = singleton Zustand** — không dùng Context Provider, export trực tiếp từ store file
- **Service = pure functions** — không có class, không có instance state
- **Table hook là bridge** — kết nối data với `useAdminTable`, lấy message/locale từ `@/lib/i18n` và store
  > **Table hook pattern chi tiết:** Xem [table-hook-pattern.md](./table-hook-pattern.md)
- **Screen là composition root** — lắp ráp tất cả lại, xử lý mutation callbacks

### Hai layout pattern

| Pattern | Dùng khi | Screen pattern |
|---------|----------|---------------|
| **Master-Detail** | Cần xem chi tiết phức tạp (nhiều tab, thông tin phong phú) | `MasterDetailLayout` + detail panel component |
| **List-Only** | Chỉ cần CRUD đơn giản, edit qua sheet | Chỉ `AdminDataGrid`, form sheet cho create/edit |

---

## 2. Hai Layout Pattern

### Pattern A: Master-Detail Layout (Vertical Split)

```
┌─────────────────────────────────────────────────────┐
│                  Toolbar: Search | Filters | Actions │
├─────────────────────────────────────────────────────┤
│                                                     │
│               AdminDataGrid                          │
│               (master - top panel)                  │
│                                                     │
├═══════════════════════════════════════════════════════┤
│                                                     │
│               Detail Panel                          │
│               (detail - bottom panel)               │
│               ┌─────────────────────────────────┐   │
│               │ Header + Tabs                    │   │
│               ├─────────────────────────────────┤   │
│               │ Tab Content                      │   │
│               │ (Info / Timeline / etc.)        │   │
│               └─────────────────────────────────┘   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

- `defaultMasterSize={50}` = chia đều 50% master / 50% detail theo **chiều dọc**
- `minMasterSize={35}`, `minDetailSize={35}` = tỷ lệ tối thiểu mỗi panel
- Master scroll độc lập, detail scroll độc lập
- Row click → cập nhật `selectedId` vào URL → detail reload

**Áp dụng:** module có chi tiết bản ghi dạng Master-Detail (template hiện chưa có module mẫu dùng — layout dùng chung nằm ở `src/layouts/master-detail-layout/`)

### Pattern B: List-Only Layout

```
┌─────────────────────────────────────────────────────┐
│ Toolbar: Search | Filters | Actions                 │
├─────────────────────────────────────────────────────┤
│                                                     │
│   AdminDataGrid                                     │
│   (row click → open edit sheet)                     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Áp dụng:** mọi module nghiệp vụ có chi tiết bản ghi (template hiện chưa có màn Master-Detail nào chạy — xem [detail-panel-pattern.md](../detail-panel-pattern.md))

> **Master-Detail pattern chi tiết:** Xem [detail-panel-pattern.md](../detail-panel-pattern.md) — DetailPanelShell API, auto-select, PanelActions, tab types, sheet/panel separation.

---

## 3. Cấu trúc thư mục bắt buộc

```
src/features/<area>/
├── components/                 # Screen-level UI components (sheets, detail panels, tabs)
│   ├── *.sheet.tsx              # Bottom sheet / side sheet cho create/edit
│   ├── *.panel.tsx              # Detail panel (Master-Detail pattern)
│   ├── *.tab.tsx                # Tab content components
│   └── *.form.tsx               # Form component (dùng trong sheet)
│
├── constants/                   # Module-level constants
│   ├── *.ts                    # Constants files (errors, misc, etc.)
│   └── index.ts                # Re-export all constants
│
├── stores/                     # Zustand store (singleton, không có Provider)
│   ├── *.store.ts              # Store definition + useXxxContext selector hook
│   └── index.ts                # Re-export store, types, hook
│
│   # ⚠️ Deviation của một số module cũ: đặt store trong `context/` thay vì
│   # `stores/`. Cả 2 folder đều chấp nhận được — chỉ khác tên thư mục, nội dung
│   # + hook name giống nhau. Khi tạo module mới → ưu tiên `stores/` (mẫu
│   # `users/stores/`). Xem §5 và "Cross-module service access".
├── hooks/                      # React Query hooks + custom hooks
│   ├── use-*-query.ts          # TanStack Query hooks (list, detail, mutations)
│   ├── use-*-table.tsx         # Table definition hook (MRT columns + config)
│   ├── use-*-lookups.ts        # Lookup/combobox data hooks
│   └── use-*-excel.ts          # Excel import/export hooks (optional)
│
├── screens/                    # Screen components (composition root)
│   └── *-list-screen.tsx       # List screen chính
│
├── schemas/                    # Zod validation schemas
│   ├── *-filter-schema.ts      # URL/search filter schema
│   └── *-form-schema.ts        # Create/update form schema
│
├── services/                  # API service layer (pure functions)
│   ├── *.ts                    # Service functions (params/payloads imported from types/)
│   ├── *.mock.ts               # Mock data (dev only)
│   └── index.ts                # Barrel export + re-export types
│
└── types/                     # Domain types + API response types
    ├── *.ts                    # Main domain entity type
    └── *-service.ts          # Query params, payloads, response types (tách riêng)
```

---

## 4. File bắt buộc & Optional

### Bắt buộc (sẽ báo lỗi nếu thiếu khi build)

| File | Mô tả |
|------|--------|
| `screens/*-list-screen.tsx` | Screen chính |
| `hooks/use-*-query.ts` | React Query hooks |
| `hooks/use-*-table.tsx` | Table definition |
| `types/*.ts` | Entity type |
| `types/*-service.ts` | Service params, payloads, interface |
| `schemas/*-filter-schema.ts` | Filter schema cho URL state |
| `stores/*.store.ts` | Zustand store |
| `stores/index.ts` | Re-export từ stores |
| `services/*.ts` | Service functions |
| `services/index.ts` | Barrel export + re-export types |

### Optional (tạo khi cần)

| File | Khi nào cần |
|------|-------------|
| `schemas/*-form-schema.ts` | Khi cần validate form create/update |
| `hooks/use-*-excel.ts` | Khi có import/export Excel |
| `hooks/use-*-lookups.ts` | Khi cần lookup data cho combobox |
| `services/*.mock.ts` | Khi có mock adapter |
| `components/*.sheet.tsx` | Khi có create/edit form sheet |
| `components/*.panel.tsx` | Khi dùng Master-Detail pattern |
| `constants/` | Khi có error messages hoặc file constants |

---

## 5. Stores / Zustand

### Pattern: Singleton Zustand Store

**Không dùng Context Provider.** Export singleton store + selector hook trực tiếp.

```typescript
// stores/{module}-store.ts
import { createStore, useStore } from "zustand";
import type { Entity } from "../types/entity";

type ModalKey = "CREATE" | "EDIT" | "RESET_PASSWORD";

export interface ModuleState {
  modals: Record<ModalKey, boolean | null>; // modal visibility
  dataEntity: Entity | null;                 // entity data cho modal

  openModal: (key: ModalKey, data?: Entity) => void;
  closeModal: () => void;
}

const initialModals: Record<ModalKey, boolean | null> = {
  CREATE: null,
  EDIT: null,
  RESET_PASSWORD: null,
};

export const createModuleStore = () =>
  createStore<ModuleState>((set) => ({
    modals: { ...initialModals },
    dataEntity: null,

    openModal: (key, data) =>
      set(() => ({
        modals: Object.fromEntries(
          (Object.keys(initialModals) as ModalKey[]).map((k) => [k, k === key])
        ),
        dataEntity: data ?? null,
      })),

    closeModal: () =>
      set(() => ({
        modals: { ...initialModals },
        dataEntity: null,
      })),
  }));

export const moduleStore = createModuleStore();

export function useModuleContext<T>(selector: (state: ModuleState) => T): T {
  return useStore(moduleStore, selector);
}
```

```typescript
// stores/index.ts — re-export
export { moduleStore, createModuleStore } from "./module-store";
export type { ModuleState } from "./module-store";
export { useModuleContext } from "./module-store";
```

### Modal Action Mapping

| Action | Store Call | dataEntity | Use Case |
|--------|------------|------------|----------|
| CREATE | `openModal("CREATE")` | `null` | Open create form |
| EDIT | `openModal("EDIT", entity)` | entity | Open edit form |
| RESET_PASSWORD | `openModal("RESET_PASSWORD", entity)` | entity | Reset password dialog |
| DELETE | Preset button | N/A | ButtonActions preset handles |
| DEACTIVATE/REACTIVATE | Preset button | N/A | Inline mutation |

### Tên hook — Luôn là `useXxxContext`

**Quy tắc**: dù store nằm trong `stores/` hay `context/` (deviation), tên hook export **luôn là `useXxxContext`** (không phải `useXxxStore`).

**Lý do**: nhiều caller đã import `useXxxContext` từ trước; đổi tên hook sẽ phải refactor toàn bộ consumer. Giữ tên hook ổn định → chỉ cần rename folder khi migrate, không đụng call site.

### Phân biệt nơi lưu state

| State | Nơi lưu | Lý do |
|-------|---------|-------|
| Filter params, pagination, selectedId | URL (`useURLState`) | Shareable, back/forward |
| Modal visibility, entity data | Zustand store | Transient UI |
| Form draft / pending data | Component `useState` | Chỉ dùng trong form |

---

## 6. Service Layer

### Pattern: FP (Pure Functions) + Barrel Export — Không dùng Class/Singleton

**Directory structure:**
```
services/
├── module-service.ts           # Pure functions: getList, getById, create, update, delete, [changeStatus]
├── module-service-mock.ts      # Mock implementation (dev only)
└── index.ts                   # Barrel export với APP_USE_MOCK switch
```

> **Filename convention**: mock file đặt tên `*-service-mock.ts` (suffix `-service-mock`) — không dùng `*.mock.ts`. Lý do: nhất quán với `*-service.ts` đặt cùng folder, grep dễ phân biệt mock vs real.

**Service types location:** `types/xxx-service.ts` (NOT in services/)

```
types/
├── module.ts                  # Domain entity type
└── module-service.ts         # Params, payloads, IModuleService interface
```

**Nguyên tắc:**
- Pure functions, stateless — không class instance, không singleton factory
- Barrel export xử lý APP_USE_MOCK switch — không cần factory pattern
- ERRORS constant object cho error messages
- `mapRow` export để tái sử dụng (mock, tests)
- Service namespace object cho `moduleServices.list()` style calls

### ERRORS constant — 2 vị trí chấp nhận được

| Vị trí | Khi nào dùng | Ví dụ |
|--------|-------------|-------|
| **Inline `const ERRORS = {...} as const`** trong file service | Module có ≤ 6 error keys, không share giữa các module | `users/services/user-service.ts`, `users/mocks/user-mock-service.ts` |
| **Tách `constants/errors.ts`** | Module có > 6 error keys, hoặc cần import từ nơi khác (vd: toast notify helper) | quy ước `constants/errors.ts` export `<MODULE>_ERRORS` |

Cả 2 style đều OK; chọn theo độ lớn + reuse scope. Khi tách file → đặt trong `constants/` không phải `services/`.

### `mapRow` export — khuyến nghị, không bắt buộc

- Doc này đề xuất `export function mapRow(row): Entity` để mock + test tái sử dụng.
- Thực tế hiện trạng: module mẫu `users` để formatter ở `lib/user-format.ts` và helper nội bộ trong service.
- Khi viết module mới → ưu tiên export; khi refactor module cũ → nâng cấp nếu đã có unit test cho mapper.

### Types (`types/xxx-service.ts`)

```typescript
import type { PaginatedResult, BaseListParams } from "../../shared/types";
import type { Module, ModuleLookup } from "../types/module";

export type ModuleListParams = BaseListParams & {
  keyword?: string | null;
  isActive?: boolean | null;
};

export type ModuleCreatePayload = {
  code: string;
  name: string;
  // ... other create fields matching API request
};

export type ModuleUpdatePayload = ModuleCreatePayload & {
  id: number;
};

export type ModuleChangeStatusPayload = {
  isActive: boolean;
  reason?: string;
};

export type ModuleLookupParams = {
  keyword?: string | null;
};

export interface IModuleService {
  list(params: ModuleListParams): Promise<PaginatedResult<Module>>;
  getById(id: number): Promise<Module | null>;
  create(payload: ModuleCreatePayload): Promise<Module>;
  update(id: number, payload: ModuleUpdatePayload): Promise<Module>;
  delete(id: number): Promise<void>;
  changeStatus?(id: number, payload: ModuleChangeStatusPayload): Promise<void>; // optional
  getLookup?(params?: ModuleLookupParams): Promise<ModuleLookup[]>;             // optional
}
```

### Service (`module-service.ts`)

```typescript
// Pure function approach: stateless API adapter

import axiosClient from "@/lib/api/axios";
import { handleApiOK, handleApiError } from "@/lib/api/handle-api";
import { readStringField, readNumberField, readRecord } from "@/lib/api/normalize-paged-list";
import { extractApiEntity } from "@/lib/api/api-envelope";
import { buildFilterBody, toPaginatedResult, readCreatedId } from "../../shared/api-helpers";
import type { Module, ModuleLookup } from "../types/module";
import type {
  ModuleListParams,
  ModuleCreatePayload,
  ModuleUpdatePayload,
  ModuleChangeStatusPayload,
  ModuleLookupParams,
} from "../types/module-service";
import type { PaginatedResult } from "../../shared/types";

const BASE = "/module-path";

const ERRORS = {
  LIST: "Không thể tải danh sách",
  GET_BY_ID: "Không thể tải chi tiết",
  CREATE: "Không thể tạo",
  UPDATE: "Không thể cập nhật",
  DELETE: "Không thể xóa",
  CHANGE_STATUS: "Không thể thay đổi trạng thái",
} as const;

// mapRow: exported for reuse in mock/test
export function mapRow(row: Record<string, unknown>): Module {
  return {
    id: readNumberField(row, "id", "Id"),
    code: readStringField(row, "code", "Code"),
    name: readStringField(row, "name", "Name"),
    // ... map all fields matching API response
    isActive: Boolean(row.isActive ?? row.IsActive ?? true),
  };
}

export async function getList(params: ModuleListParams): Promise<PaginatedResult<Module>> {
  try {
    const body = buildFilterBody({
      pageIndex: params.pageIndex,
      pageSize: params.pageSize,
      searchKeyword: params.keyword,
      isActive: params.isActive,
    });
    const response = await axiosClient.post(`${BASE}/search`, body);
    const res = handleApiOK<unknown>(response);
    if (!res.success || res.data == null) throw new Error(res.errors?.[0]?.message ?? ERRORS.LIST);
    return toPaginatedResult(res.data, mapRow, params);
  } catch (error) {
    throw new Error(handleApiError(error).errors?.[0]?.message ?? ERRORS.LIST);
  }
}

export async function getById(id: number): Promise<Module | null> {
  try {
    const response = await axiosClient.get(`${BASE}/${encodeURIComponent(String(id))}`);
    const res = handleApiOK<unknown>(response);
    if (!res.success) throw new Error(res.errors?.[0]?.message ?? ERRORS.GET_BY_ID);
    if (res.data == null) return null;
    const raw = readRecord(extractApiEntity(res.data) ?? res.data);
    return raw ? mapRow(raw) : null;
  } catch (error: any) {
    if (error?.response?.status === 404) return null;
    throw new Error(handleApiError(error).errors?.[0]?.message ?? ERRORS.GET_BY_ID);
  }
}

export async function create(payload: ModuleCreatePayload): Promise<Module> {
  try {
    const response = await axiosClient.post(BASE, payload);
    const res = handleApiOK<unknown>(response);
    if (!res.success) throw new Error(res.errors?.[0]?.message ?? ERRORS.CREATE);
    const id = readCreatedId(res.data);
    if (id > 0) { const d = await getById(id); if (d) return d; }
    return { ...payload, id: id || 0 } as Module;
  } catch (error) {
    throw new Error(handleApiError(error).errors?.[0]?.message ?? ERRORS.CREATE);
  }
}

export async function update(id: number, payload: ModuleUpdatePayload): Promise<Module> {
  try {
    const response = await axiosClient.put(`${BASE}/${encodeURIComponent(String(id))}`, payload);
    const res = handleApiOK<unknown>(response);
    if (!res.success) throw new Error(res.errors?.[0]?.message ?? ERRORS.UPDATE);
    const d = await getById(id);
    if (d) return d;
    return { ...payload, id };
  } catch (error) {
    throw new Error(handleApiError(error).errors?.[0]?.message ?? ERRORS.UPDATE);
  }
}

export async function deleteEntity(id: number): Promise<void> {
  try {
    const response = await axiosClient.delete(`${BASE}/${encodeURIComponent(String(id))}`);
    const res = handleApiOK(response);
    if (!res.success) throw new Error(res.errors?.[0]?.message ?? ERRORS.DELETE);
  } catch (error) {
    throw new Error(handleApiError(error).errors?.[0]?.message ?? ERRORS.DELETE);
  }
}

// Optional: changeStatus (PATCH /{id}/status)
export async function changeStatus(id: number, payload: ModuleChangeStatusPayload): Promise<void> {
  try {
    const response = await axiosClient.patch(`${BASE}/${encodeURIComponent(String(id))}/status`, payload);
    const res = handleApiOK(response);
    if (!res.success) throw new Error(res.errors?.[0]?.message ?? ERRORS.CHANGE_STATUS);
  } catch (error) {
    throw new Error(handleApiError(error).errors?.[0]?.message ?? ERRORS.CHANGE_STATUS);
  }
}

// Optional: lookup
function mapLookupRow(row: Record<string, unknown>): ModuleLookup {
  return {
    id: readNumberField(row, "id", "Id"),
    code: readStringField(row, "code", "Code"),
    name: readStringField(row, "name", "Name"),
  };
}

export async function getLookup(params?: ModuleLookupParams): Promise<ModuleLookup[]> {
  try {
    const queryParams = new URLSearchParams();
    if (params?.keyword) queryParams.set("keyword", params.keyword);
    const query = queryParams.toString();
    const response = await axiosClient.get(`${BASE}/lookup${query ? `?${query}` : ""}`);
    const res = handleApiOK<unknown>(response);
    if (!res.success || res.data == null) return [];
    const list = Array.isArray(res.data) ? res.data : ((res.data as Record<string, unknown>).items ?? []);
    return (list as Record<string, unknown>[]).map(mapLookupRow);
  } catch {
    return [];
  }
}

// Service namespace — export as const object
export const moduleService = {
  getList,
  getById,
  create,
  update,
  delete: deleteEntity,
  ...(changeStatus !== undefined ? { changeStatus } : {}),
  ...(getLookup !== undefined ? { getLookup } : {}),
} as const;

export type ModuleService = typeof moduleService;
```

### Mock Service (`module-service-mock.ts`)

```typescript
import type { Module, ModuleLookup } from "../types/module";
import type { ModuleListParams, ModuleCreatePayload, ModuleUpdatePayload, ModuleLookupParams } from "./types";
import type { PaginatedResult } from "../../shared/types";

// Mock data — DEV ONLY
export const mockModules: Module[] = [
  { id: 1, code: "ORG001", name: "Tổ chức A", isActive: true, /* ... */ },
];

export async function getList(params: ModuleListParams): Promise<PaginatedResult<Module>> {
  // Mock implementation
  return { items: mockModules, totalCount: mockModules.length };
}

export async function getById(id: number): Promise<Module | null> {
  return mockModules.find(m => m.id === id) ?? null;
}

export async function create(payload: ModuleCreatePayload): Promise<Module> {
  const newItem: Module = { ...payload, id: Date.now() } as Module;
  mockModules.push(newItem);
  return newItem;
}

export async function update(id: number, payload: ModuleUpdatePayload): Promise<Module> {
  // Mock implementation
  return { ...payload, id } as Module;
}

export async function deleteEntity(id: number): Promise<void> {
  // Mock implementation
}

export const mockModuleService = { getList, getById, create, update, delete: deleteEntity } as const;
```

### Mock service — 2 style implementation

| Style | Khi nào dùng | Ví dụ |
|-------|-------------|-------|
| **IIFE + closure** (ưu tiên) | Module cần test isolation, muốn reset state giữa các test | quy ước bọc closure trong `*-mock-service.ts` |
| **Module-level store (`createMockStore`)** | Module đơn giản, không cần reset, mock state dùng chung các view | `users/mocks/user-mock-service.ts` |

**IIFE + closure** — pattern ưu tiên:

```typescript
// services/module-service-mock.ts
import type { Module } from "../types/module";
import type { ModuleListParams, ModuleCreatePayload } from "../types/module-service";
import type { PaginatedResult } from "../../shared/types";

const createMockModulesService = () => {
  let mockData: Module[] = [/* seed data */];

  const getList = async (params: ModuleListParams): Promise<PaginatedResult<Module>> => {
    /* ... */
  };

  const getById = async (id: number): Promise<Module | null> => {
    return mockData.find((m) => m.id === id) ?? null;
  };

  const create = async (payload: ModuleCreatePayload): Promise<Module> => {
    const newItem = { ...payload, id: Date.now() } as Module;
    mockData.push(newItem);
    return newItem;
  };

  // ... other handlers

  // Expose _reset helper for test setup
  const _reset = (next?: Module[]) => {
    mockData = next ?? [];
  };

  return { getList, getById, create, _reset };
};

export const mockModuleService = createMockModulesService();
export const _resetMockModuleService = (next?: Module[]) =>
  (mockModuleService as unknown as ReturnType<typeof createMockModulesService>)._reset(next);
```

**Khuyến nghị**: IIFE + closure vì `_reset()` cho phép test trong isolation (mỗi test case tự reset mock state). Module-level `let mockData` khó test khi nhiều test case chạy song song.

### Barrel Export (`index.ts`)

```typescript
// Service entry point: decide API vs Mock at build-time via APP_USE_MOCK

import { moduleService } from "./module-service";
import { mockModuleService } from "./module-service-mock";
import { APP_USE_MOCK } from "@/shared/config";

// Primary export: picks implementation based on APP_USE_MOCK
export const moduleServices = APP_USE_MOCK ? mockModuleService : moduleService;
export type ModuleServices = typeof moduleServices;

// ─── Legacy: Support both old class-based imports & new FP imports ────
// (transition period — remove when all imports migrated)

export { moduleService, type ModuleService } from "./module-service";
export { mockModuleService, type MockModuleService } from "./module-service-mock";
export type { IModuleService } from "../types/module-service";
```

### Nguyên tắc quan trọng

| Sai | Phải | Lý do |
|-----|-------|--------|
| Class adapter + singleton factory | FP functions + barrel export | Giảm complexity, không có shared mutable state |
| Factory pattern `getService()` | Barrel export `moduleServices` | Đơn giản hơn, tree-shakeable |
| Import từ factory | Import từ `services/index.ts` | Một nơi duy nhất để change mock/API |
| Private mapRow | Export mapRow | Reuse trong mock, testable |
| Service types trong `services/types.ts` | Service types trong `types/xxx-service.ts` | Tách riêng domain types vs service types |

### Service + Hooks Integration

```typescript
// hooks/use-module-query.ts
import { moduleServices } from "../services";  // barrel export

// KHÔNG dùng factory pattern:
// import { getModuleService } from "../services/module-service-factory";  // ❌

export function useModuleList(params: ModuleListParams) {
  return useQuery({
    queryKey: moduleKeys.list(params),
    queryFn: () => moduleServices.list(params),  // ✓
    // ...
  });
}
```

### Cross-module service access

Khi module A cần gọi service từ module B (vd: `users → auth` qua `useAuthSession`), quy tắc:

| Quy tắc | Implementation |
|---------|---------------|
| **Import trực tiếp** từ barrel export của module B | `import { useAuthSession } from "@/features/auth"` |
| **KHÔNG tạo facade** giữa 2 module | Tránh indirection thừa |
| **KHÔNG duplicate logic** vào module A | Nếu cần wrapper → đặt tại module B, không phải module A |

Ví dụ thực tế (`users/screens/users-list-screen.tsx`):

```typescript
// Cross-module: màn users đọc vai trò hiện tại từ auth để chặn cổng màn
import { useAuthSession } from "@/features/auth";

export function UsersListScreen() {
  const { session } = useAuthSession();
  const canView = session.primaryRole === ROLES.Admin;
  // ...
}
```

Khi refactor cần cross-module call → luôn kiểm tra xem module B đã có service tương ứng chưa; nếu có → import trực tiếp, không viết lại.

---

## 7. React Query Hooks

### Pattern

```
hooks/
├── use-module-query.ts   # Query keys + hooks (list, detail, mutations)
└── use-module-table.tsx  # MRT columns + useAdminTable
```

### Query Key Factory

```typescript
export const moduleKeys = {
  all: ["module"] as const,
  lists: () => [...moduleKeys.all, "list"] as const,
  list: (params: ModuleListParams) => [...moduleKeys.lists(), params] as const,
  create: () => [...moduleKeys.all, "create"] as const,
  update: () => [...moduleKeys.all, "update"] as const,
  details: () => [...moduleKeys.all, "detail"] as const,
  detail: (id: number | null) => [...moduleKeys.details(), id] as const,
} as const;
```

### Query key factory — Dual-mode bắt buộc (paginated + infinite)

Mọi module dùng admin table phải hỗ trợ cả 2 query mode (paginated và infinite). Tách query key factory thành 2 nhánh độc lập để tránh cache collision:

```typescript
export const moduleKeys = {
  all: ["module"] as const,

  // Paginated
  lists: () => [...moduleKeys.all, "list"] as const,
  list: (params: ModuleListParams) => [...moduleKeys.lists(), params] as const,

  // Infinite (tách riêng — prefix "infinite")
  infiniteLists: () => [...moduleKeys.all, "infiniteList"] as const,
  infiniteList: (params: InfiniteListParams) =>
    [...moduleKeys.infiniteLists(), params] as const,

  // ... các key khác giữ nguyên
};
```

**Quy tắc**:
- Key `infiniteLists()` / `infiniteList(params)` tách hoàn toàn khỏi `lists()` / `list(params)` — không shared prefix.
- Khi cùng filter nhưng khác mode → 2 cache entries riêng → tránh data shape mismatch.
- Composite hook `useXxxListData` (xem [table-hook-pattern.md](./table-hook-pattern.md) §mới) chỉ bật 1 trong 2 query dựa trên `enableInfinite` flag.

### Hooks

```typescript
const STALE_TIME = 1000 * 60 * 5;

export function useModuleList(params: ModuleListParams) {
  return useQuery({
    queryKey: moduleKeys.list(params),
    queryFn: () => moduleServices.list(params),
    select: (result: PaginatedResult<Module>) => ({
      items: result.items,
      totalCount: result.totalCount,
    }),
    staleTime: STALE_TIME,
    ...LIST_QUERY_DEFAULTS,
  });
}

export function useModuleDetail(id: number | null) {
  return useQuery({
    queryKey: moduleKeys.detail(id),
    queryFn: () => (id != null ? moduleServices.getById(id) : Promise.resolve(null)),
    enabled: id != null,
    staleTime: STALE_TIME,
  });
}

export function useCreateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: moduleKeys.create(),
    mutationFn: (payload: ModuleCreatePayload) => moduleServices.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: moduleKeys.all }),
  });
}

export function useUpdateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: moduleKeys.update(),
    mutationFn: ({ id, payload }: { id: number; payload: ModuleUpdatePayload }) =>
      moduleServices.update(id, payload),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: moduleKeys.all });
      qc.invalidateQueries({ queryKey: moduleKeys.detail(v.id) });
    },
  });
}

export function useDeleteModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => moduleServices.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: moduleKeys.all }),
  });
}

export function usePendingModule() {
  const isCreating = useIsMutating({ mutationKey: moduleKeys.create() }) > 0;
  const isUpdating = useIsMutating({ mutationKey: moduleKeys.update() }) > 0;

  return {
    isCreating,
    isUpdating,
    isSaving: isCreating || isUpdating,
  };
}
```

**Usage:** Dùng trong Sheet component để prevent close during save.

### Nguyên tắc

| Quy tắc | Giải thích |
|---------|-----------|
| Query key = `list(params)` | Params đầy đủ → cache riêng theo filter |
| Detail query `enabled: id != null` | Không gọi API khi chưa có id |
| Mutation invalidate `moduleKeys.all` | Đơn giản, invalidate tất cả queries của module |
| `select` map về `{ items, totalCount }` | Chuẩn shape cho table hook |

### Mutation options typing — ưu tiên 2-generic

| Style | Hiện trạng | Khuyến nghị |
|-------|------------|-------------|
| **2-generic `MutationOptions<TData, TVariables>`** | khuyến nghị chung | ✅ Ưu tiên — type-safe cho cả input lẫn output |
| **1-generic `MutationOptions<TData>`** | mutation đơn giản (id → void) | OK cho mutation đơn giản |
| **Ad-hoc `mutation.mutate(vars, { onSuccess })`** | một số module cũ | ❌ Drift — thiếu mutation key cho `useIsMutating` |

Khi viết mutation mới → dùng `MutationOptions<TData, TVariables>` 2-generic + `mutationKey` để `useIsMutating` hoạt động.

### Mutation invalidation — chi tiết, không `all` rộng

| Sai | Phải | Lý do |
|-----|-------|-------|
| `qc.invalidateQueries({ queryKey: moduleKeys.all })` | `qc.invalidateQueries({ queryKey: moduleKeys.lists() })` + `qc.invalidateQueries({ queryKey: moduleKeys.infiniteLists() })` | Tránh vô hiệu hoá lookups / activityLogs không liên quan |
| Invalidate toàn bộ module | Invalidate `lists()` + `detail(id)` | `all` quá rộng, có thể vô hiệu cache lookup dropdown không cần refresh |

Module mẫu `users` invalidate thẳng `userKeys.root` (phủ cả nhánh paginated lẫn infinite) — module có tách `lists()`/`detail(id)` thì invalidate đúng nhánh, đừng `all` rộng.

---

## 8. Screen Component

### Cấu trúc bắt buộc

```
<>
  {/* Sheet / Dialog — cùng cấp với AdminPageShell */}
  {editModal !== null && <ModuleUpdateSheet open={editModal} />}
  <AlertDialogStatus ... />

  <AdminPageShell title={...}>
    <AppToolBar>
      <AppToolBarFilters>...</AppToolBarFilters>
      <AppToolBarActions>...</AppToolBarActions>
    </AppToolBar>

    {/* Master-Detail hoặc AdminGridContainer */}
    <AdminGridContainer>
      ...
    </AdminGridContainer>
  </AdminPageShell>
</>
```

**Quy tắc:**
- `AdminPageShell` bọc các nội dung hiển thị chính: `AppToolBar`, `MasterDetailLayout`, `AdminGridContainer`
- Sheet / Dialog nằm cùng cấp với `AdminPageShell`, bên trong `<>...</>`

### AppToolBarActions — Thứ tự bắt buộc

```
<AppToolBarActions>
  <ButtonRefresh />                    ← Trái ngoài cùng
  <ExcelActions />                    ← (nếu có) giữa
  <ButtonApp preset="add" />         ← Phải ngoài cùng
</AppToolBarActions>
```

| Vị trí | Component | Mô tả |
|---------|-----------|--------|
| Trái ngoài | `ButtonRefresh` | Luôn có — refetch data |
| Giữa | `ExcelActions` | Chỉ khi module có import/export excel |
| Phải ngoài | `ButtonApp preset="add"` | Nếu có — mở sheet create |

### Pattern A: Master-Detail Screen

```typescript
// screens/module-list-screen.tsx
import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  useModuleList,
  useModuleDetail,
} from "../hooks/use-module-query";
import { useModuleTable } from "../hooks/use-module-table";
import { useModuleContext } from "../stores/module-store";
import useURLState from "@/shared/hooks/useURLState";
import { m } from "@/lib/i18n";
import { AdminFilters } from "@/components/layout/admin-filters";
import { TableSkeleton } from "@/components/feedback/table-skeleton";
import { AdminDataGrid } from "@/components/data-display/admin-data-grid";
import { ButtonApp } from "@/components/button/button-app";
import { ButtonRefresh } from "@/components/button/button-refresh";
import InputSearch from "@/components/forms/input-search";
import ModuleFilterForm, { MODULE_FILTER_FORM_ID } from "../components/module-filter-form";
import ModuleUpdateSheet from "../components/module-update-sheet";
import ModuleDetailPanel from "../components/module-detail-panel";
import { ExcelActions } from "@/components/layout";

import {
  AdminGridContainer,
  AdminPageShell,
  AppToolBar,
  AppToolBarActions,
  AppToolBarFilters,
} from "@/components/layout/admin-page-layout";
import { MasterDetailLayout } from "@/layouts/master-detail-layout/master-detail-layout";
import { notifyAdminError, notifyAdminSuccess } from "../../shared/admin-toast-notify";

import { moduleFiltersSchema } from "../schemas/module-filter-schema";

const SKELETON_ROWS = 8;
const SKELETON_COLUMNS = 6;

const ModuleListScreen = () => {

  // ── URL State (filter params + selectedId) ─────────────────────────────────
  const {
    keyword,
    isActive,
    selectedId,
    pageNumber,
    pageSize,
    apiParams,
    setFiltersParams,
  } = useURLState(moduleFiltersSchema, {
    apiKeyMap: { pageNumber: "pageIndex" },
    excludeKeys: ["selectedId"],
  });

  // ── Data ──────────────────────────────────────────────────────────────────
  const { data: { items, totalCount }, isLoading, isFetching, refetch } = useModuleList(apiParams);

  // ── Store ─────────────────────────────────────────────────────────────────
  const openModal = useModuleContext((s) => s.openModal);
  const closeModal = useModuleContext((s) => s.closeModal);

  // ── Detail Entity ──────────────────────────────────────────────────────────
  // Priority: detail query (always refetch after mutation)
  //           > items fallback (first render before detail resolves)
  const { data: detailEntity } = useModuleDetail(selectedId ?? null);
  const activeEntity = useMemo(() => {
    if (!selectedId) return null;
    return detailEntity ?? items.find((e) => e.id === selectedId) ?? null;
  }, [detailEntity, items, selectedId]);

  // ── Auto-select first row on initial load ───────────────────────────────────
  const autoSelectedRef = useRef(false);
  useEffect(() => {
    if (isLoading || items.length === 0) return;
    if (selectedId) return;
    if (autoSelectedRef.current) return;
    autoSelectedRef.current = true;
    setFiltersParams({ selectedId: items[0]!.id });
  }, [isLoading, items, selectedId, setFiltersParams]);

  // ── Filter Count ────────────────────────────────────────────────────────────
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (isActive !== null) count++;
    return count;
  }, [isActive]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleApplyFilters = useCallback(
    (values: Record<string, unknown>) => {
      setFiltersParams({
        isActive: (values.isActive as boolean | undefined) ?? undefined,
        pageNumber: 1,
      });
    },
    [setFiltersParams],
  );

  // ── Table ─────────────────────────────────────────────────────────────────
  const table = useModuleTable({
    data: items,
    totalCount,
    onRowClick: (entity) => setFiltersParams({ selectedId: entity.id }),
    selectedRowId: activeEntity?.id != null ? String(activeEntity.id) : null,
  });

  return (
    <>
      {/* Sheet — KHÔNG truyền props */}
      <ModuleUpdateSheet />

      <AdminPageShell title={m["system.module.title"]()}>
        <AppToolBar>
          <AppToolBarFilters>
            <InputSearch
              defaultValue={keyword}
              onSubmit={(val) => setFiltersParams({ keyword: val })}
            />
            <AdminFilters
              formId={MODULE_FILTER_FORM_ID}
              activeCount={activeFilterCount}
              onApply={handleApplyFilters}
            >
              <ModuleFilterForm
                defaultValues={{ isActive: isActive ?? undefined }}
              />
            </AdminFilters>
          </AppToolBarFilters>

          <AppToolBarActions>
            <ButtonRefresh onClick={() => refetch()} loading={isLoading || isFetching} />
            <ExcelActions
              labels={excelDialogLabels}
              onDownloadTemplate={handleDownloadTemplate}
              onExport={handleExport}
              onImportFile={handleImportFile}
              disabled={isFetching}
              loading={isLoading}
            />
            <ButtonApp preset="add" onClick={() => openModal("CREATE")} loading={isLoading}>
              {m["system.module.addItem"]()}
            </ButtonApp>
          </AppToolBarActions>
        </AppToolBar>

        <AdminGridContainer>
          <MasterDetailLayout
            defaultMasterSize={50}
            minMasterSize={35}
            minDetailSize={35}
            masterPanel={
              isLoading && items.length === 0 ? (
                <TableSkeleton rows={SKELETON_ROWS} columns={SKELETON_COLUMNS} className="border-0 shadow-none" />
              ) : (
                <AdminDataGrid table={table} />
              )
            }
            detailPanel={(controls) => (
              <ModuleDetailPanel
                entity={activeEntity}
                onToggle={controls.onToggle}
                isCollapsed={controls.isCollapsed}
                className="border-0 rounded-none"
              />
            )}
          />
        </AdminGridContainer>
      </AdminPageShell>
    </>
  );
};

export default ModuleListScreen;
```

### Pattern B: List-Only Screen

**Screen — generic `{ModuleName}` pattern:**

```typescript
export function ModuleListScreen() {
  // ── Store ──────────────────────────────────────────────────────────────────
  const openModal = useModuleContext((s) => s.openModal);

  return (
    <>
      {/* Sheet — KHÔNG truyền props */}
      <ModuleUpdateSheet />

      <AdminPageShell title={m["system.module.title"]()}>
        <AppToolBar>
          <AppToolBarFilters>...</AppToolBarFilters>
          <AppToolBarActions>
            <ButtonRefresh onClick={() => refetch()} loading={isLoading} fetching={isFetching} />
            <ButtonApp preset="add" onClick={() => openModal("CREATE")} loading={isLoading}>
              {m["system.module.addItem"]()}
            </ButtonApp>
          </AppToolBarActions>
        </AppToolBar>

        <AdminGridContainer>
          {isLoading && items.length === 0 ? (
            <TableSkeleton rows={SKELETON_ROWS} columns={SKELETON_COLUMNS} className="border-0 shadow-none" />
          ) : (
            <AdminDataGrid table={table} />
          )}
        </AdminGridContainer>
      </AdminPageShell>
    </>
  );
}
```

**Sheet — self-contained `{ModuleName}UpdateSheet` pattern:**

```typescript
// components/module-update-sheet.tsx
import { memo } from "react";
import { AdminSheet, AdminSheetContent, AdminSheetFooter, AdminSheetHeader, AdminSheetHeaderMeta, AdminSheetTitle } from "@/components/overlay/admin-sheet";
import { ButtonApp } from "@/components/button";
import { m } from "@/lib/i18n";
import { useModuleContext } from "../stores/module-store";
import { ModuleForm, FORM_ID } from "./module-form";
import { usePendingModule } from "../hooks/use-module-query";

const ModuleUpdateSheet = () => {
  const closeModal = useModuleContext((s) => s.closeModal);
  const modals = useModuleContext((s) => s.modals);
  const isEdit = !!modals.EDIT;
  const open = !!modals.CREATE || !!modals.EDIT;

  const { isSaving } = usePendingModule();

  const handleClose = () => {
    closeModal(isEdit ? "EDIT" : "CREATE");
  };

  return (
    <AdminSheet
      open={open}
      onOpenChange={() => {
        if (!isSaving) handleClose();
      }}
    >
      <AdminSheetContent side="right" variant="wide">
        <AdminSheetHeader>
          <AdminSheetHeaderMeta>
            <AdminSheetTitle>
              {isEdit ? m["system.module.editSheetTitle"]() : m["system.module.createSheetTitle"]()}
            </AdminSheetTitle>
          </AdminSheetHeaderMeta>
        </AdminSheetHeader>

        {open && <ModuleForm />}

        <AdminSheetFooter>
          <ButtonApp
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => handleClose()}
          >
            {m["common.cancel"]()}
          </ButtonApp>
          <ButtonApp
            preset="save"
            type="submit"
            loading={isSaving}
            form={FORM_ID}
          >
            {m["common.save"]()}
          </ButtonApp>
        </AdminSheetFooter>
      </AdminSheetContent>
    </AdminSheet>
  );
};

export default memo(ModuleUpdateSheet);
```

**Quy tắc Sheet (Self-Contained):**
- Sheet KHÔNG nhận props từ Screen
- Sheet tự derive: `open`, `isEdit` từ `modals` store
- Sheet tự derive `isEdit` từ `modals.EDIT`
- `usePendingModule()` hook để track saving state — disable close button khi isSaving=true
- `{open && <Form />}` để tránh render form khi sheet đóng (performance)
- Close prevented during save via `isSaving` check

### Variant: Sheet không prop `open` (Permissions Pattern)

Một số module (vd: `permissions`) dùng variant nơi Sheet **không nhận prop `open`** mà tự derive từ store:

```typescript
// permissions-update-sheet.tsx — KHÔNG có Props interface
export function PermissionsUpdateSheet() {
  const modals = usePermissionsContext((s) => s.modals);
  const dataEntity = usePermissionsContext((s) => s.dataEntity);
  const closeModal = usePermissionsContext((s) => s.closeModal);

  const isEdit = Boolean(modals.EDIT);
  const isOpen = Boolean(modals.CREATE || modals.EDIT);  // ← tự derive

  return (
    <AdminSheet open={isOpen} onOpenChange={(v) => { if (!v) closeModal(); }}>
      {/* ... */}
    </AdminSheet>
  );
}
```

**Screen usage — không truyền prop:**
```tsx
<PermissionsUpdateSheet />  {/* Không cần open={...} */}
```

**Lưu ý:** Đây là deviation của module có sheet tự derive trạng thái mở. Module mới làm theo pattern hiện hành: `FormSheet` nhận `open` từ store qua `useXxxContext` (mẫu `user-create-sheet.tsx`).

---

## 9. Zod Schemas

### Filter Schema (URL State)

```typescript
// schemas/module-filter-schema.ts
export const moduleFiltersSchema = {
  pageNumber:    { type: "number",          defaultValue: 1  },
  pageSize:      { type: "number",          defaultValue: 10 },
  keyword:       { type: "string",          defaultValue: ""  },
  isActive:      { type: "nullableBoolean", defaultValue: null },
  // Thêm các filter khác theo nhu cầu
} as const;
```

**Quy tắc:**
- `defaultValue` phải match với initial state trong hook/store
- Dùng `nullableBoolean` cho filter có 3 trạng thái (all/active/inactive)
- Filter nào không có trong URL → dùng `defaultValue`

### Form Schema (Create/Update Validation)

```typescript
// schemas/module-form-schema.ts
import { z } from "zod";

export const moduleFormSchema = z.object({
  code: z.string().min(1, "Mã không được để trống"),
  name: z.string().min(1, "Tên không được để trống"),
  description: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
});

export type ModuleFormSchema = z.infer<typeof moduleFormSchema>;
```

---

## 10. Constants

```typescript
// constants.ts
export const MODULE_IMPORT_MAX_BYTES = 5 * 1024 * 1024; // 5MB
export const MODULE_IMPORT_ACCEPT = ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export const MODULE_ERRORS = {
  LIST: "Không thể tải danh sách",
  CREATE: "Không thể tạo",
  UPDATE: "Không thể cập nhật",
  DELETE: "Không thể xóa",
} as const;
```

**Khi nào cần constants.ts:**
- Có error messages riêng cho module
- Có file size/accept type cho import
- Có magic numbers cần đặt tên

---

## 11. Types

### Domain Entity Type

```typescript
// types/module.ts
export type Module = {
  // Core
  id: number;
  code: string;
  name: string;
  isActive: boolean;

  // Audit
  createdAt: string;
  createdBy: number | null;
  createdByName: string;
  updatedAt: string | null;
  updatedBy: number | null;
  updatedByName: string;
};
```

### Query/Service Types (tách riêng)

```typescript
// types/module-service.ts
import type { BaseListParams } from "../../shared/types";

export type ModuleListParams = BaseListParams & {
  keyword?: string;
  isActive?: boolean | null;
};

export type ModuleCreatePayload = {
  code: string;
  name: string;
  isActive?: boolean;
};

export type ModuleUpdatePayload = ModuleCreatePayload & {
  id: number;
};
```

---

## 12. Components

### Sheet Component (Create/Edit)

Sheet hoàn toàn self-contained — tự derive `open`, `isEdit` từ store, tự track saving state.

```typescript
// components/module-update-sheet.tsx
import { memo } from "react";
import { AdminSheet, AdminSheetContent, AdminSheetFooter, AdminSheetHeader, AdminSheetHeaderMeta, AdminSheetTitle } from "@/components/overlay/admin-sheet";
import { ButtonApp } from "@/components/button";
import { m } from "@/lib/i18n";
import { useModuleContext } from "../stores/module-store";
import { ModuleForm, FORM_ID } from "./module-form";
import { usePendingModule } from "../hooks/use-module-query";

const ModuleUpdateSheet = () => {
  const closeModal = useModuleContext((s) => s.closeModal);
  const modals = useModuleContext((s) => s.modals);
  const isEdit = !!modals.EDIT;
  const open = !!modals.CREATE || !!modals.EDIT;

  const { isSaving } = usePendingModule();

  const handleClose = () => {
    closeModal(isEdit ? "EDIT" : "CREATE");
  };

  return (
    <AdminSheet
      open={open}
      onOpenChange={() => {
        if (!isSaving) handleClose();
      }}
    >
      <AdminSheetContent side="right" variant="wide">
        <AdminSheetHeader>
          <AdminSheetHeaderMeta>
            <AdminSheetTitle>
              {isEdit ? m["system.module.editSheetTitle"]() : m["system.module.createSheetTitle"]()}
            </AdminSheetTitle>
          </AdminSheetHeaderMeta>
        </AdminSheetHeader>

        {open && <ModuleForm />}

        <AdminSheetFooter>
          <ButtonApp
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => handleClose()}
          >
            {m["common.cancel"]()}
          </ButtonApp>
          <ButtonApp
            preset="save"
            type="submit"
            loading={isSaving}
            form={FORM_ID}
          >
            {m["common.save"]()}
          </ButtonApp>
        </AdminSheetFooter>
      </AdminSheetContent>
    </AdminSheet>
  );
};

export default memo(ModuleUpdateSheet);
```

> **Form pattern chi tiết:** Xem [form-pattern.md](../form-pattern.md) — Form/Sheet separation 2-file, react-hook-form + zodResolver, Section primitives (SectionStack/SectionGrid/SectionSplit), render-prop footer `children(isDirty)`, lookup cascade (Province → Ward).

### Detail Panel Component (Master-Detail)

```typescript
// components/module-detail-panel.tsx
import { DetailPanelShell } from "@/layouts/master-detail-layout/components/DetailPanelShell";
import type { DetailPanelControls } from "@/layouts/master-detail-layout/master-detail-layout";
import type { Module } from "../types/module";

interface ModuleDetailPanelProps extends DetailPanelControls {
  entity: Module | null;
  className?: string;
}

export function ModuleDetailPanel({ entity, className }: ModuleDetailPanelProps) {
  if (!entity) {
    return (
      <DetailPanelShell title="Chi tiết" className={className}>
        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
          Chọn một mục để xem chi tiết
        </div>
      </DetailPanelShell>
    );
  }

  return (
    <DetailPanelShell title={entity.name} className={className}>
      {/* Tabs + Content */}
    </DetailPanelShell>
  );
}
```

### AdminFilters Compound Component

Compound component cho filter sheet của repo cũ — gồm `AdminFilters` (root), `AdminFilterSheet`, và `AdminFilterSheetTrigger` (đặt tại `src/components/layout/admin-filters.tsx` ở repo cũ; **template hiện không có file này** — filter giữ trên URL qua `useSearchStates`, xem module mẫu `users`).

**Cấu trúc:**

```
AdminFilters (root)
├── AdminFilterSheet (sheet container)
└── AdminFilterSheetTrigger (button với badge count)
```

**Screen usage:**

```typescript
// screens/module-list-screen.tsx
<AdminFilters
  formId={MODULE_FILTER_FORM_ID}
  activeCount={activeFilterCount}
  onApply={handleApplyFilters}
>
  <AdminFilterSheet>
    <ModuleFilterForm defaultValues={filterValues} />
  </AdminFilterSheet>
  <AdminFilterSheetTrigger activeCount={activeFilterCount} />
</AdminFilters>
```

**Context contract:**

```typescript
interface AdminFiltersContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  formId: string;
  applyLabel: string;
  clearLabel: string;
  onApply: (values: Record<string, unknown>) => void;
}
```

**Filter form pattern:**

Filter form KHÔNG nhận form instance từ parent. Tự tạo `useForm` bên trong, đọc `formId`, `onApply`, `setOpen` từ `useAdminFiltersContext()`.

```typescript
// components/module-filter-form.tsx
const ModuleFilterForm = ({ defaultValues }) => {
  const { formId, setOpen, onApply } = useAdminFiltersContext();

  const form = useForm<ModuleFilterSchema>({
    resolver: zodResolver(moduleFilterSchema) as any,
    defaultValues,
  });

  const onSubmit = (values: ModuleFilterSchema) => {
    onApply(values as Record<string, unknown>);
    setOpen(false);
  };

  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-4">
        {/* Specialized selects — đã có label internal, KHÔNG wrap AdminFilterField */}
        <OrganizationFormSelect name="organizationId" control={control} label={m["system.module.organizationId"]()} />
        <StatusFormSelect name="statusId" control={control} label={m["system.module.status"]()} />
        {/* ... */}
      </div>
    </form>
  );
};
```

**Quy tắc:**

| Sai | Phải | Lý do |
|-----|-------|--------|
| Wrap specialized select bằng `AdminFilterField` | Specialized select đã có label internal | Tránh duplicate label |
| Filter form nhận `form` prop từ parent | Filter form tự tạo `useForm` | Self-contained, đơn giản hóa |
| `AdminFilterField` cho InputApp/TextareaApp | Không dùng `AdminFilterField` | Bỏ qua hoàn toàn, field tự layout internal |

> **Filter form pattern chi tiết:** Xem [form-pattern.md](./form-pattern.md) — Specialized Select Form Components, filter schema, lookup selects cho filter.

### ButtonRefresh Component

Dùng `ButtonRefresh` thay vì `Button tone="refresh"` — có cooldown countdown, tự động disable khi loading/fetching.

```typescript
// Import
import { ButtonRefresh } from "@/components/button/button-refresh";

// Props
interface ButtonRefreshProps {
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  loading?: boolean;      // Hiển thị spinner khi true
  fetching?: boolean;     // Icon spin khi true
  disabled?: boolean;
  className?: string;
  label?: React.ReactNode;
  loadingText?: string;
  cooldown?: number;      // Seconds countdown (default: 5)
  icon?: React.ComponentType<{ className?: string }>;
}
```

**Sử dụng trong AppToolBarActions:**

```typescript
<AppToolBarActions>
  <ButtonRefresh
    onClick={() => refetch()}
    loading={isLoading}
    fetching={isFetching}
  />
  {/* ... other actions */}
</AppToolBarActions>
```

| Props | Mô tả |
|-------|--------|
| `loading` | Spinner icon khi đang load data lần đầu |
| `fetching` | Icon spin khi đang refetch (background refresh) |
| `cooldown` | Countdown seconds trước khi cho phép click lại (default 5s) |

---

## 15. Shared Utilities

### Filter Helpers (nếu cần custom logic)

```typescript
// shared/module-filters.ts (đặt trong module, dùng chéo thì lên src/lib/)
export const ALL_STATUS = "all" as const;
export type StatusFilterValue = typeof ALL_STATUS | "active" | "inactive";

export function isStatusFilterValue(v: string | null): v is StatusFilterValue {
  return v === ALL_STATUS || v === "active" || v === "inactive";
}

export function statusFilterToApi(v: StatusFilterValue): boolean | null {
  if (v === ALL_STATUS) return null;
  return v === "active";
}
```

---

## 16. Checklist

### Khi tạo module mới

```
□ Tạo cấu trúc thư mục đầy đủ
□ Tạo types/module.ts + types/module-service.ts
□ Tạo stores/module-store.ts (Zustand singleton) + stores/index.ts
□ Tạo schemas/module-filter-schema.ts
□ Tạo services/module-service.ts + services/index.ts
□ Tạo hooks/use-module-query.ts (TanStack Query hooks)
□ Tạo hooks/use-module-table.tsx (MRT table definition)
□ Tạo screens/module-list-screen.tsx (composition root)
□ Update i18n messages — thêm key `system.{module}.*` vào mọi `messages/{locale}.json` trong `project.inlang/settings.json`
□ Kiểm tra route đã registered chưa
□ Test: load list → create → edit → delete
□ Test: URL params (filter, pagination) có hoạt động không
□ Test: Master-Detail auto-select first row (nếu dùng pattern A)
```

### Khi refactor module hiện có

```
□ Đánh giá: module đang ở layout nào (Master-Detail vs List-Only)
□ Kiểm tra store có phải Zustand singleton không
□ Kiểm tra service có phải pure functions không
□ Kiểm tra table hook có dùng useAdminTable + StatusBadge + MRT_Localization không
□ Kiểm tra message vi/en có đầy đủ key không (`pnpm test` chạy parity test)
□ Kiểm tra filter schema có khớp với URL state không
□ Dọn backup files (*.backup.ts, *.bak)
□ Sau refactor: chạy lint + verify không có breaking changes
```

### Permissions-Style Refactor (Self-Contained Components)

Khi refactor theo pattern "self-contained mutations" (sheet + form tự giữ mutation, screen chỉ composition):

```
□ Sheet — KHÔNG nhận prop open, tự derive isOpen = Boolean(modals.CREATE || modals.EDIT)
□ Form — mutations internal (useCreateXxx, useUpdateXxx), KHÔNG nhận onSubmit prop
□ Form — toast + closeModal onSuccess, KHÔNG gọi callback ra ngoài
□ Screen — composition root ONLY, KHÔNG có mutation handlers
```

---

## Phụ lục: Refactor / Migration Steps

### Checklist đánh giá module hiện tại

```
□ Module đang ở layout nào? (Master-Detail / List-Only)
□ Store — dùng Zustand singleton hay Context Provider hay useState?
□ Service — pure functions hay class instance hay factory pattern?
□ Table hook — dùng useAdminTable chuẩn chưa?
□ Filter — dùng useURLState + schema hay useState trực tiếp?
□ i18n — đủ message key chưa?
□ Backup files — có *.backup.ts, *.bak, *.old cần xóa?
□ CSS — có inline styles, hardcoded colors không?
□ API calls — có đang gọi trực tiếp trong component không?
```

### Thứ tự refactor đề xuất

| Bước | Hành động | Lý do |
|-------|-----------|--------|
| 1 | Tạo `types/module-service.ts` | Đồng bộ types trước khi refactor service/hooks |
| 2 | Tạo `schemas/module-filter-schema.ts` | Schema làm nền tảng cho URL state |
| 3 | Tạo `stores/module-store.ts` + `stores/index.ts` | Thay thế useState/Context bằng Zustand singleton |
| 4 | Refactor `services/module-service.ts` | Import types từ `types/module-service.ts` |
| 5 | Refactor `hooks/use-module-query.ts` | Đảm bảo query keys + mutations chuẩn |
| 6 | Refactor `hooks/use-module-table.tsx` | Lấy chuỗi qua `m["…"]()` (`@/lib/i18n`), dùng `useAdminTable` |
| 7 | Refactor screen | Dùng `useURLState` + store selectors |
| 8 | Xóa backup files | Dọn dẹp sau khi verify |
| 9 | Test end-to-end | Load → Create → Edit → Delete |

### Những điều cần tránh

| Sai | Phải | Lý do |
|-----|-------|--------|
| Gọi API trực tiếp trong component | Dùng service layer | Tái sử dụng, testable |
| Mix useState + Context cho UI state | Chỉ dùng Zustand store | Consistent, predictable |
| Filter state trong useState | Dùng `useURLState` + schema | Shareable link, browser nav |
| Hardcoded error messages | Tách vào `constants.ts` | i18n-ready |
| Đặt types trong service file | Tách vào `types/module-service.ts` | Reusable cho hooks/components |
| Backup code giữ lại | Xóa sau khi verify | Tránh confusion |
| Comment reference đến plan/issue | Xóa trước commit | Không leak plan context |

---

## Mock chuẩn (áp dụng cho mọi module)

Hạ tầng dùng chung ở `src/lib/mock/`:

| Hàm | Vai trò |
|---|---|
| `createMockStore<T>({ seed, getKey })` | Kho dữ liệu trong bộ nhớ. Seed **lười** (chỉ chạy ở lần đọc đầu), có pub/sub để nhiều view cùng bộ dữ liệu đồng bộ. API: `getAll`, `getById`, `insert(rows, 'start'\|'end')`, `update`, `updateMany`, `remove`, `replaceAll`, `subscribe` |
| `simulateLatency(ms = 240)` | Độ trễ giả để skeleton/nút disabled quan sát được |
| `filterRows` / `sortRows` / `paginateRows` | Truy vấn generic trên mảng. `paginateRows(rows, page, perPage)` dùng page **1-based** |

### Cấu trúc thư mục

```text
src/features/app/<area>/
├── types/
│   ├── <area>.ts                # thực thể + enum domain
│   └── <area>-service.ts        # params, payload, interface I<Area>Service
├── mocks/
│   ├── <area>.mock.ts           # dữ liệu sinh cố định + createMockStore
│   ├── <area>-lookups.mock.ts   # lookup tĩnh
│   ├── <area>-mock-service.ts   # cài đặt I<Area>Service
│   └── index.ts
└── services/
    ├── <area>-service.ts        # adapter API thật
    └── index.ts                 # điểm chuyển APP_USE_MOCK duy nhất
```

Domain types nằm ở `types/`, **không** nằm trong `mocks/`. File mock service đặt tên `*-mock-service.ts` để phân biệt rõ với adapter thật `*-service.ts`.

### Quy tắc

- **Dữ liệu sinh cố định, không random**: tính giá trị từ chỉ số của bản ghi (xem `seedUsers()` trong `src/features/app/users/mocks/user-mock-service.ts`) để ảnh chụp màn hình và test ổn định giữa các lần chạy.
- **Phân bố có chủ đích** thay vì ngẫu nhiên đều — dữ liệu demo trông giống thật hơn (ví dụ: đa số bản ghi đang hoạt động).
- **Tạo bản ghi mới**: dựng từ `generateX(nextId - 1)` rồi ghi đè bằng dữ liệu người dùng nhập, nhờ vậy các trường chỉ đọc luôn hợp lệ mà form không cần khai báo.
- **Lọc và sắp xếp trước khi phân trang**: `getList` lọc theo `keyword`, sắp xếp theo `sortBy`/`sortOrder` rồi mới cắt trang — `TotalItem` là tổng sau khi lọc.
- ⚠️ `createMockStore` giữ state ở **phạm vi module** nên trên server state dùng chung giữa các request. Trên server chỉ được **đọc** mock (route loader prefetch lúc SSR, seed cố định nên khớp dữ liệu trình duyệt); mọi thao tác ghi (tạo/sửa/xoá) chạy từ client qua TanStack Query — không gọi mutation mock trong server function hay server route.

Tham chiếu đầy đủ: `src/features/app/users/mocks/user-mock-service.ts`.
