# Detail Panel Pattern

> **Chưa áp dụng**
> Repo hiện chưa có màn hình Master-Detail nào đang chạy. `MasterDetailLayout` và `DetailPanelShell` **đã tồn tại** ở `src/layouts/master-detail-layout/` (dùng chung, chưa có module mẫu).
> Ví dụ `employees` / `investors` trong tài liệu trỏ tới module đã bị xoá. Dùng làm tham khảo thiết kế, không phải mô tả code hiện tại.


## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Canonical Example](#2-canonical-example)
3. [DetailPanelShell API](#3-detailpanelshell-api)
4. [DETAIL_TABS Constant](#4-detail_tabs-constant)
5. [Auto-select First Row](#5-auto-select-first-row)
6. [Active Entity Resolution](#6-active-entity-resolution)
7. [PanelActions Pattern](#7-panelactions-pattern)
8. [Tab Types](#8-tab-types)
9. [Sheet/Panel Separation](#9-sheetpanel-separation)
10. [Mock Data Tabs](#10-mock-data-tabs)
11. [Checklist](#11-checklist)

---

## 1. Tổng quan

Dùng **Master-Detail Layout** khi detail phức tạp, nhiều tab, hoặc cần xem thông tin phong phú mà không rời khỏi list.

| Pattern | Dùng khi |
|---------|----------|
| **Master-Detail** | Detail có ≥2 tabs, nhiều sections, actions (edit/toggle) |
| **List-Only** | Detail chỉ là 1-2 fields, edit qua sheet đơn giản |

> **Base patterns:** Xem [module-pattern.md](../module-pattern.md) cho folder structure, service layer, store, và table hook.

---

## 2. Canonical Example

Module `employees` (repo cũ — đã bị xoá khỏi template) là canonical implementation trong thiết kế dưới đây:

```
src/features/system/employees/
├── components/
│   ├── employees-detail-panel.tsx    ← DetailPanelShell + tabs wiring (canonical)
│   ├── info-tab.tsx                 ← Full 12-col grid layout
│   ├── timeline-tab.tsx             ← Real API MRT table
│   ├── documents-tab.tsx            ← Mock read-only table
│   └── sales-history-tab.tsx        ← Mock read-only table
├── constants/
│   └── employee-detail.ts           ← DETAIL_TABS constant
├── screens/
│   └── employees-list-screen.tsx    ← MasterDetailLayout + auto-select
├── hooks/
│   └── use-employees-query.ts       ← useEmployeeDetail, useStaffActivityLogs
└── types/
    └── employee.ts
```

**File đọc thêm:**

| File | Line | Pattern |
|------|------|---------|
| `employees-list-screen.tsx` | 245-254 | Auto-select first row |
| `employees-list-screen.tsx` | 240-243 | Active entity resolution |
| `employees-list-screen.tsx` | 343-350 | MasterDetailLayout wiring |
| `employees-detail-panel.tsx` | 143-236 | DetailPanelShell + renderContent |
| `employees-detail-panel.tsx` | 62-139 | PanelActions getEmployeeActions |
| `employee-detail.ts` | 1-14 | DETAIL_TABS constant |
| `timeline-tab.tsx` | 37-146 | TimelineTab with real API |
| `info-tab.tsx` | 49-310 | InfoTab with SectionSplit |

---

## 3. DetailPanelShell API

### Props

```typescript
interface DetailPanelControls {
  onToggle: () => void;
  isCollapsed: boolean;
}

interface DetailPanelShellProps<T extends string = string> {
  icon?: LucideIcon;
  title?: string;
  badge?: ReactNode;
  actions?: ReactNode;
  tabs?: ReadonlyArray<{ id: T; label: string; icon: LucideIcon }>;
  defaultTab?: T;
  renderContent?: (tabId: T) => ReactNode;
  isVisible?: boolean;           // mặc định true
  emptyState?: ReactNode;        // hiển thị khi !isVisible hoặc !entity
  className?: string;
}
```

### Empty state pattern

```tsx
// Khi chưa chọn entity
<DetailPanelShell ... emptyState={
  <div className="flex h-full min-h-[80px] items-center justify-center text-xs text-muted-foreground">
    Chọn một nhân viên để xem chi tiết
  </div>
}>
```

### isVisible prop

```tsx
// Dùng !!entity để boolean — tránh render panel rỗng
isVisible={!!employee}
```

### renderContent switch pattern

```tsx
renderContent={(id) => {
  if (!employee) return null;
  switch (id) {
    case "info":
      return <InfoTab employee={employee} />;
    case "timeline":
      return <TimelineTab employee={employee} />;
    case "documents":
      return <DocumentsTab employee={employee} />;
    case "sales":
      return <SalesHistoryTab employee={employee} />;
  }
}}
```

---

## 4. DETAIL_TABS Constant

```typescript
// constants/employee-detail.ts
import { UserRound, Building2, History, FolderOpen } from "lucide-react";

export const DETAIL_TABS = [
  { id: "info", label: "Chi tiết", icon: UserRound },
  { id: "timeline", label: "Lịch sử thực hiện", icon: History },
  { id: "documents", label: "Tài liệu", icon: FolderOpen },
  { id: "sales", label: "Lịch sử bán hàng", icon: Building2 },
] as const;

export type EmployeeDetailTabId = (typeof DETAIL_TABS)[number]["id"];
```

---

## 5. Auto-select First Row

Dùng `useRef` làm guard để tránh infinite loop khi `setFiltersParams` trigger `useEffect` lại.

```typescript
// employees-list-screen.tsx:245-254
const autoSelectedRef = useRef(false);

useEffect(() => {
  if (isLoading || items.length === 0) return;   // chưa load xong
  if (selectedId) return;                        // đã có row được chọn
  if (autoSelectedRef.current) return;          // đã auto-select rồi
  autoSelectedRef.current = true;
  setFiltersParams({ selectedId: items[0]!.id });
}, [isLoading, items, selectedId, setFiltersParams]);
```

### Guards order quan trọng

| Guard | Lý do |
|-------|-------|
| `isLoading` | Tránh access `items[0]` khi data chưa có |
| `items.length === 0` | Tránh crash khi list rỗng |
| `selectedId` | Không override user đã chọn thủ công |
| `autoSelectedRef.current` | Chỉ auto-select 1 lần duy nhất |

---

## 6. Active Entity Resolution

Dùng `useEmployeeDetail` (endpoint riêng) làm source of truth, fallback sang `items.find()` để tránh nháy empty state khi mới chọn row.

```typescript
// employees-list-screen.tsx:240-243
const { data: detailEmployee } = useEmployeeDetail(selectedId ?? null);

const activeEmployee = useMemo(() => {
  if (!selectedId) return null;
  return detailEmployee ?? items.find((e) => e.id === selectedId) ?? null;
}, [detailEmployee, items, selectedId]);
```

### Tại sao cả 2?

| Nguồn | Mục đích |
|--------|----------|
| `useEmployeeDetail` | Source of truth — luôn refetch sau mutation, hiển thị data mới nhất |
| `items.find()` | Fallback — cho first render trước khi detail query resolve |

---

## 7. PanelActions Pattern

`getEmployeeActions()` trả về `PanelActionConfig[]`, được pass vào `PanelActions`.

```typescript
// employees-detail-panel.tsx:62-139
function getEmployeeActions(
  employee: Employee,
  handlers: {
    onEdit: (emp: Employee) => void;
    onLockAccount: (id: number, isCurrentlyLocked: boolean) => void;
    onChangeStatus: (id: number) => void;
    onLinkUser: (id: number) => void;
    onDelete: (id: number) => void;
  },
): PanelActionConfig {
  const isActive = employee.isActive;

  return [
    // Conditional visibility
    {
      type: "button",
      label: "Cấp tài khoản",
      visible: !employee.userId,           // chỉ hiện nếu chưa có user
      onClick: () => handlers.onLinkUser(employee.id),
    },

    // Preset button
    {
      type: "button",
      preset: "edit",
      label: "Sửa",
      onClick: () => handlers.onEdit(employee),
    },

    // Conditional preset: lock/unlock theo isActive
    isActive
      ? ({ type: "button", preset: "lock", label: "Khoá", ... } as const)
      : ({ type: "button", preset: "unlock", label: "Mở khoá", ... } as const),

    // Destructive
    {
      type: "button",
      label: "Xóa",
      variant: "destructive",
      onClick: () => handlers.onDelete(employee.id),
    },
  ];
}
```

### Delegation pattern

Actions **không xử lý trực tiếp** — gọi `handlers` để delegate về list screen, nơi có mutation + AlertDialog.

```typescript
// employees-detail-panel.tsx:165-171
const handleLockAccount = useCallback(
  (id: number, _isCurrentlyLocked: boolean) => {
    // Delegate về list screen — list screen dùng isActive để chọn AlertDialogStatus state
    openModal("DEACTIVATE", id);
  },
  [openModal],
);
```

### Responsive label

```typescript
const LABEL_RESPONSIVE = "hidden @[600px]:inline";

// Trong action config:
{ label: "Khoá", labelClassName: LABEL_RESPONSIVE, showLabel: true, ... }
```

---

## 8. Tab Types

### InfoTab — Full layout, read-only

Dùng `SectionSplit` chia 2 cột: main (Personal + Work info) và aside (Account + SystemMeta).

```tsx
// info-tab.tsx:53-67
<SectionSplit
  asideWidth="340px"
  main={
    <SectionStack>
      <PersonalInfoSection employee={employee} />
      <WorkInfoSection employee={employee} />
    </SectionStack>
  }
  aside={
    <SectionStack>
      <AccountSection employee={employee} />
      <SystemMetaSection employee={employee} />
    </SectionStack>
  }
/>
```

Components trong InfoTab: `Descriptions`, `InlineIcon`, `StatusBadge`, `Badge`, `formatDateDisplay`, `formatDateTimeDisplay`.

### TimelineTab — Real API MRT table

```typescript
// timeline-tab.tsx:41-43
const { data: logResult, isLoading, isFetching } = useStaffActivityLogs(
  employee.userId ?? employee.id,
);

// MRT table không có row actions (read-only)
enableRowActions: false,
```

Columns: `actionCode` (badge), `actionName`, `resourceName`, `message`, `userName`, `ipAddress`, `createdAt`.

### Read-only tabs — Mock MRT table

Dùng `useAdminTable` + mock data, **không có `renderRowActions`**.

---

## 9. Sheet/Panel Separation

### Rule

| Component | Xóa / Giữ | Lý do |
|-----------|-----------|-------|
| `EmployeeDetailSheet` | **Xóa** | Thay bằng detail panel trong MasterDetailLayout |
| `EmployeeUpdateSheet` | **Giữ** | Edit employee — modal dialog |
| `EmployeeLinkUserSheet` | **Giữ** | Link user — modal dialog |

### Khi nào sheet, khi nào panel

| Thao tác | UI pattern |
|----------|-----------|
| Xem chi tiết (read-only, nhiều tabs) | Detail panel |
| Tạo entity mới | Sheet |
| Sửa entity | Sheet |
| Liên kết (link user, assign role) | Sheet |
| Toggle state (activate/deactivate) | AlertDialog (từ list screen) |

### Delete flow — Navigate sau xóa

```typescript
// employees-list-screen.tsx:213-216
const currentIdx = items.findIndex((e) => e.id === deleteEmployeeId);
if (currentIdx !== -1) {
  const nextItem = items[currentIdx + 1] ?? items[currentIdx - 1] ?? null;
  setFiltersParams({ selectedId: nextItem?.id ?? undefined });
}
```

---

## 10. Mock Data Tabs

### Interface definitions

```typescript
// types/staff-document.ts
export interface StaffDocument {
  id: number;
  type: string;              // DOCUMENT_TYPES
  name: string;
  documentNumber: string;
  issuedDate: string;
  issuedBy: string;
  expiryDate: string | null;
  fileUrl: string;
  note: string;
  createdAt: string;
}

// types/staff-sales-history.ts
export interface StaffSalesHistory {
  id: number;
  customerName: string;
  productCode: string;
  productName: string;
  transactionType: string;   // SALES_TYPES
  amount: number;
  transactionDate: string;
  contractNumber: string;
  status: "completed" | "pending" | "cancelled";
  note: string;
  createdAt: string;
}
```

### Constants

```typescript
const DOCUMENT_TYPES = [
  "Hợp đồng lao động",
  "Quyết định tuyển dụng",
  "Bằng cấp/Chứng chỉ",
  "CMND/CCCD",
  "Sơ yếu lý lịch",
  "Giấy khám sức khỏe",
  "Ảnh thẻ",
  "Khác",
];

const SALES_TYPES = [
  "Đặt cọc",
  "Ký HĐMB",
  "Thanh toán đợt 1",
  "Thanh toán đợt 2",
  "Thanh toán đợt 3",
  "Bàn giao nhà",
  "Hoàn cọc",
  "Chuyển nhượng",
];
```

### Table hooks cho mock tabs

```typescript
// hooks/use-staff-documents-table.ts
export function useStaffDocumentsTable(data: StaffDocument[]) {
  // useAdminTable + MRT columns
  // Read-only: enableRowActions: false
}

// hooks/use-staff-sales-history-table.ts
export function useStaffSalesHistoryTable(data: StaffSalesHistory[]) {
  // useAdminTable + MRT columns
  // Read-only: enableRowActions: false
}
```

---

## 11. Checklist

### Master-Detail Layout

```
□ MasterDetailLayout với defaultMasterSize={50}, minMasterSize={35}, minDetailSize={35}
□ masterPanel: AdminDataGrid hoặc TableSkeleton khi loading
□ detailPanel: render prop nhận controls (onToggle, isCollapsed)
□ Auto-select first row với useRef guard
□ Active entity resolution: detailQuery ?? items.find()
□ Delete → navigate sang row kế tiếp
□ Dialogs (AlertDialogStatus) render ở list screen, không đặt trong detail panel
```

### DetailPanelShell

```
□ icon, title (entity name), badge (status)
□ isVisible={!!entity}
□ emptyState khi !isVisible
□ tabs={DETAIL_TABS}, defaultTab
□ renderContent switch tab id → tab component
```

### PanelActions

```
□ getEmployeeActions() function trả PanelActionConfig[]
□ Conditional visibility: visible: !employee.userId
□ Conditional preset: isActive ? lock : unlock
□ Handlers delegate về list screen qua openModal()
□ labelClassName="hidden @[600px]:inline" cho responsive
```

### Tabs

```
□ InfoTab: SectionSplit layout, Descriptions, read-only fields
□ TimelineTab: useStaffActivityLogs (real API), MRT table, enableRowActions: false
□ DocumentsTab: mock data, MRT table, enableRowActions: false
□ SalesHistoryTab: mock data, MRT table, enableRowActions: false
□ Tab components là memo + displayName
```

### Sheet/Panel Separation

```
□ EmployeeDetailSheet → xóa (thay bằng detail panel)
□ EmployeeUpdateSheet → giữ lại (edit)
□ EmployeeLinkUserSheet → giữ lại (link user)
□ AlertDialog xử lý toggle/delete ở list screen level
```

### i18n

```
□ Tabs labels trong DETAIL_TABS
□ Empty state text
□ Panel action labels
□ Status badge labels
```
