---
report_type: generic-doc
status: current
last_updated: 2026-10-22
---

# Code Standards

Quy ước code của template: YAGNI — KISS — DRY, TypeScript strict mode, pnpm-only,
conventional commits, và state boundary theo `docs/adr-001-state-boundary.md`.

## State boundary (tóm tắt)

Bốn tầng rạch ròi, chi tiết tại `docs/adr-001-state-boundary.md`:

| Tầng | Tech | Vị trí |
| --- | --- | --- |
| Server data | TanStack Query | `src/lib/query/`, `src/modules/*/hooks/` |
| Global UI | Zustand | `src/store/`, `src/modules/*/stores/` |
| Tree-scoped provider | React Context | `src/lib/i18n/context.tsx`, `src/modules/auth/providers/` |
| Local | `useState`/`useReducer` | trong component |

Lưu ý `src/context/` không tồn tại — Context thật nằm ở i18n + auth providers.

## Module conventions

- Mỗi module đặt dưới `src/modules/` với cấu trúc chuẩn: `components/`,
  `screens/`, `hooks/`, `services/`, `stores/`, `mocks/`, `schemas/`, `types/`,
  `lib/` (tham khảo module mẫu `src/modules/app/users/`).
- **`services/index.ts` là điểm chọn mock/API duy nhất của module** — chọn theo
  `APP_USE_MOCK` (`@/config/env`). Riêng auth đổi mock ở route BFF qua
  `APP_AUTH_USE_MOCK`. Caller chỉ phụ thuộc interface `IXxxService` ở `types/`.
- **Không tạo parallel "v2"/"enhanced"** — update file hiện tại.
- **Không tạo parallel button/card/input/table systems** — dùng `src/components/ui`
  (shadcn base-nova) + wrappers trong thư mục category tương ứng (`data-display/`,
  `data-entry/`, `feedback/`, `layout/`, `general/`).
- Bảng danh sách admin dùng `DataTable` (`src/components/data-table/`) + hooks
  `src/hooks/table/` + tokens `src/lib/configs/admin-grid-tokens.ts`; không đưa
  vào hệ bảng thứ hai.
- **Comment chỉ cho non-obvious intent** — code phải tự giải thích được. Không
  reference phase number / finding code (F1, Y1…) / audit label / tên plan trong
  code, test hay tên file — lý do trong comment phải ổn định, tự chứa.

## Xử lý lỗi tải dữ liệu

- Service ném `ApiRequestError` (`src/lib/api/handle-api.ts`) — **không** bọc
  lại thành `new Error(...)`. Muốn đổi message, dùng `apiError.withMessage(...)`
  để giữ `status`/`code`/`traceId`.
- Phân loại lỗi qua `apiError.kind` (`network` / `forbidden` / `not-found` /
  `rate-limited` / `maintenance` / `server` / `client` / `unknown`); không rẽ
  nhánh theo `message`.
- Hook danh sách trả `error` = lỗi **chặn** màn: lỗi phạm vi, hoặc list lỗi khi
  `query.data === undefined`. Refetch nền lỗi mà cache còn thì không chặn.
- Màn danh sách: `if (error) return <ScreenQueryError … />`
  (`src/components/feedback/query-error-state.tsx`) trước khi rẽ mobile/desktop.
  Không tự vẽ UI lỗi riêng, không hiện `error.message` thô cho người dùng.
- Thiếu quyền: `ScreenForbidden` (`src/components/feedback/screen-forbidden.tsx`).
- Chi tiết kỹ thuật của lỗi (status, endpoint, stack) chỉ hiện khi
  `APP_SHOW_ERROR_DETAILS` (theo `NEXT_PUBLIC_APP_ENV`, mặc định ẩn ở production).
  Xem mẫu mọi loại lỗi ở Dev Portal `/ui-kit/error-states`.
- QueryClient (`src/lib/query/query-client.ts`): chỉ retry `server`/`network`,
  tối đa 2 lần; 4xx không retry. `QueryCache`/`MutationCache.onError` gọi
  `reportError` (`src/lib/monitoring/report-error.ts`) — điểm duy nhất để cắm
  monitoring sau này; không tự log lỗi query trong component.
- Refetch nền hỏng khi cache còn dữ liệu → báo nhẹ (toast chung ở
  `src/app/providers.tsx`), không chặn màn.
- Bug render trong App Portal → `src/app/app/error.tsx` (giữ shell); root layout
  sập → `src/app/global-error.tsx`.

## i18n

- User-facing strings **phải** qua `@/lib/i18n` (`useT`/`getDictionary`); locale
  theo `LocaleProvider` + cookie `NEXT_LOCALE`; switcher chuẩn là
  `LanguageSwitcher` (`src/lib/i18n/language-switcher.tsx`).
- Thêm copy mới: cập nhật cả `vi` và `en` dictionary trong cùng change. Kiểm
  parity: `node src/lib/i18n/verify-dictionary-parity.mjs`.

## Components

### Naming

- **kebab-case**, có nghĩa, mô tả mục đích; tên dài OK — đọc tên phải hiểu ngay
  không cần mở file. Ví dụ trong template: `user-create-sheet.tsx`,
  `users-list-screen.tsx`, `appearance-picker.tsx`.

### LOC limits

| Loại | Giới hạn | Quá → split theo |
| --- | --- | --- |
| Components / hooks | ≤500 LOC | logical boundary |
| Pages / layouts / modules | ≤700 LOC | logical boundary |
| Config / generated | ≤1000 LOC | — |

### Code guidelines

- **YAGNI — KISS — DRY**: tránh one-off abstraction/helper; extract chỉ khi có
  ≥2-3 callers hoặc logic lặp thật.
- Không quá khắt khe về style lint, nhưng **không syntax error, code phải compile**.
- `try/catch` cho error handling theo security standards.

## Configuration

### TypeScript strict mode

- `pnpm typecheck` (`tsc --noEmit`) **bắt buộc sạch trước commit**; CI
  (`.github/workflows/pr-check.yml`) chạy lại lint + typecheck + build trên PR.
- Khi tạo interface/service: verify implementation khớp bằng cách assign cho
  type hoặc cast `as InterfaceType`.
- `catch (error)` **phải cast** trước khi truyền vào typed function:
  ```ts
  // ❌ error is unknown
  apiErrorMessage(error, fallback)
  // ✅ cast trước khi truyền
  apiErrorMessage(error as { error?: { message?: string } | null }, fallback)
  ```
- Mock service **phải export đúng method names** như interface `IXxxService`;
  dùng `as unknown as InterfaceType` chỉ là workaround tạm — ưu tiên sửa interface.
- Build fail vì TypeScript → deploy block.

### ESLint

- Flat config `eslint.config.mjs`: `eslint-config-next/core-web-vitals` +
  `eslint-config-next/typescript`.
- `@typescript-eslint/no-explicit-any: warn`, `react/no-unescaped-entities: warn`.
- Override có chủ đích cho `data-table`/`data-grid`/`table` + `src/hooks/{table,data-grid}`
  (port nguyên trạng từ tablecn, không có eslint upstream): tắt một số rule
  `react-hooks/*` và `@typescript-eslint/no-empty-object-type`. Không mở rộng
  danh sách tắt.
- Global ignores: `.next/**`, `out/**`, `build/**`, `next-env.d.ts`, `.claude/**`.

### Prettier

- Format toàn bộ `**/*.{ts,tsx}`; plugin `prettier-plugin-tailwindcss` sort class.
- Chạy `pnpm format`.

## Pre-commit / Pre-push

- `pnpm lint` + `pnpm typecheck` trước commit.
- Conventional Commits; message mô tả thay đổi, không reference AI.
- **Không commit `.env`, secret, key**; không commit artifact sinh ra
  (`.next`, `tsconfig.tsbuildinfo`).

## UI standards (anti-AI-look)

Ngăn giao diện "AI-generated look". Chi tiết đầy đủ:
`.claude/rules/anti-ai-look.md` và `docs/design-guidelines.md`.

| Rule | Override | Khi nào dùng |
| --- | --- | --- |
| Input | `rounded-md`/`rounded-sm`, `h-8`, `px-2.5`, `text-sm` | Thay default `rounded-lg` `h-9` |
| Button | `rounded-lg` mặc định OK (đã override trong `button.tsx`) | Button |
| Card | `rounded-lg` + border, không shadow | Card admin |
| Badge/pill | `rounded-4xl` | Chỉ badge/pill |
| Avatar | `rounded-full` | OK |

- Spacing xen kẽ `gap-3`/`gap-4`/`gap-5`; padding vary `p-3`/`p-4`/`p-5`.
- Headings `tracking-tight`; vary `leading-5`/`leading-6` và font weight.
- Motion vary duration 150-300ms; `ease-out` cho exit.

## Troubleshooting

| Vấn đề | Cách xử lý |
| --- | --- |
| Build/typecheck fail vì TS error | `pnpm typecheck` xem lỗi; `catch (error)` phải cast |
| Lint warn `react-hooks` ở thư mục table | Override có chủ đích (port tablecn) — không fix |
| Dictionary parity fail | `node src/lib/i18n/verify-dictionary-parity.mjs` |
| Thiếu chuỗi UI sau khi thêm key | Kiểm tra đã thêm cả `vi` và `en` trong cùng change |
