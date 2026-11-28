# Common Patterns

Mẫu hay gặp: form, bảng, nhãn trạng thái, i18n, thông báo, khung trang. Thứ dùng chung nằm ở `docs/design-patterns/reuse-catalog.md` — tra ở đó trước.

## Form

`react-hook-form` + zod + `FormField` / `InputApp`; form trong sheet dùng `FormSheet` với `formId` trỏ tới `<form id>`. Mẫu: `src/features/app/users/components/user-create-form.tsx` + `user-create-sheet.tsx`, schema `schemas/user-form-schema.ts`.

- Message của zod là **khoá i18n** (`"fullName"`, `"usernameFormat"`), `FormField` dịch khi hiển thị.
- Lỗi service ném khoá, hiển thị qua `resolveErrorMessage` (`src/lib/i18n`).
- Nút Lưu khoá khi đang lưu (`usePendingUser`-style: `useIsMutating`).

## Bảng

`DataTable` (`src/components/data-table/`) + `useServerTable` + kit cột (`createTableSettingsKit`). Mẫu: `src/features/app/users/hooks/use-users-table.tsx`, `lib/users-table-settings.ts`, `lib/user-columns.tsx`. Cột không sort được phải `enableSorting: false`.

## Nhãn trạng thái / vai trò

`BadgeStatus` (`src/components/data-display/badge-status.tsx`), `RoleBadge`. Màu theo trạng thái khai ở config, không rải class trong component.

## i18n

```tsx
import { m } from "@/lib/i18n/messages"
<h1>{m["users.title"]()}</h1>
m["users.row.deleted"]({ name })          // có tham số
```

Chuỗi ở `messages/{vi,en}.json` — thêm khoá vào **cả hai** file; sau đó `pnpm i18n:compile` (chạy sẵn trong `typecheck` / `test`). Khoá động: `lookupMessage`.

## Thông báo

```tsx
import notify from "@/components/feedback/app-notify"
notify.success(m["users.created"]())
```

Không dùng thư viện toast khác.

## Khung trang và bố cục

- Trang trong app: `AppContentShell` (+ `isTableShell` cho bảng), mobile `MobilePageShell`; khối `AppCard`; thanh công cụ `AppToolBar` / `AppToolBarFilters` / `AppToolBarActions`.
- Trang chi tiết hai cột: `TwoColumnLayout`; nhiều tab: `DetailPanelTabs`.
- Lưới responsive: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`. Đừng lặp `gap-4`/`p-4` đều tăm tắp — xem `.claude/rules/anti-ai-look.md`.
