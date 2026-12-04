---
report_type: generic-doc
status: current
last_updated: 2026-11-01
---

# Code Standards

Quy ước code của template: YAGNI — KISS — DRY, TypeScript strict mode, pnpm-only,
conventional commits, và state boundary theo `docs/adr-001-state-boundary.md`.

## State boundary (tóm tắt)

Bốn tầng rạch ròi, chi tiết tại `docs/adr-001-state-boundary.md`:

| Tầng | Tech | Vị trí |
| --- | --- | --- |
| Server data | TanStack Query | `src/lib/query/`, `src/features/*/hooks/` |
| Global UI | Zustand | `src/store/`, `src/features/*/stores/` |
| Tree-scoped provider | React Context | `src/lib/i18n/context.tsx`, `src/features/auth/providers/` |
| Local | `useState`/`useReducer` | trong component |

Lưu ý `src/context/` không tồn tại — Context thật nằm ở i18n + auth providers.

## Module conventions

- Mỗi module đặt dưới `src/features/` với cấu trúc chuẩn: `components/`,
  `screens/`, `hooks/`, `services/`, `stores/`, `mocks/`, `schemas/`, `types/`,
  `lib/` (tham khảo module mẫu `src/features/app/users/`).
- **`services/index.ts` là điểm chọn mock/API duy nhất của module** — chọn theo
  `APP_USE_MOCK` (`@/config/env`). Riêng auth đổi mock trong server function
  (`src/features/auth/server/auth-functions.ts`) qua `APP_AUTH_USE_MOCK`.
- Code chạy phía server: `createServerFn` trong `server/` của module (input
  kiểm bằng zod, mỗi handler tự kiểm phiên) và file `*.server.ts` cho helper
  server-only — import protection của TanStack Start chặn client import chúng. Caller chỉ phụ thuộc interface `IXxxService` ở `types/`.
- **Không tạo parallel "v2"/"enhanced"** — update file hiện tại.
- **Không tạo parallel button/card/input/table systems** — dùng `src/components/ui`
  (shadcn base-mira trên Base UI) + wrappers trong thư mục category tương ứng
  (`data-display/`, `data-entry/`, `feedback/`, `layout/`, `general/`).
- Wrapper `ui/` giữ API kiểu Radix để call site không đổi: `asChild` (→ prop
  `render` của Base UI qua `asChildProps` trong `ui/slot.tsx`), `onOpenChange(open)`
  một tham số, `onSelect`/`onEscapeKeyDown`/`onOpenAutoFocus` (`ui/overlay-events.tsx`),
  `delayDuration`. Màn hình không import `@base-ui/react` trực tiếp. `asChild` lên
  phần tử không phải `<button>` (vd link) cần thêm `nativeButton={false}`.
- Trạng thái trong class Tailwind dùng thuộc tính của Base UI (`data-open`,
  `data-checked`, `data-pressed`, `data-popup-open`), không phải `data-state`.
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
  `APP_SHOW_ERROR_DETAILS` (theo `VITE_APP_ENV`, mặc định ẩn ở production).
  Xem mẫu mọi loại lỗi ở Dev Portal `/ui-kit/error-states`.
- QueryClient (`src/lib/query/query-client.ts`): chỉ retry `server`/`network`,
  tối đa 2 lần; 4xx không retry. `QueryCache`/`MutationCache.onError` gọi
  `reportError` (`src/lib/monitoring/report-error.ts`) — điểm duy nhất để cắm
  monitoring sau này; không tự log lỗi query trong component.
- Refetch nền hỏng khi cache còn dữ liệu → báo nhẹ (toast chung ở
  `src/providers/root-providers.tsx`), không chặn màn.
- Bug render trong App Portal → `errorComponent` của `src/routes/_app.tsx` (giữ
  shell); route khác → `defaultErrorComponent` trong `src/router.tsx`.
- Lỗi từ server function: `toApiRequestError` (`src/lib/api/handle-api.ts`) đổi
  về `ApiRequestError` cùng `kind` như đường axios; gọi qua `callServerFn`
  (`src/lib/api/server-fn-call.ts`) để 401 tự refresh rồi thử lại.

## i18n

- User-facing strings **phải** qua `@/lib/i18n`: `m["key"]()` (key tĩnh, có
  kiểm kiểu) hoặc `lookupMessage(key)` (key ghép lúc chạy). Locale theo cookie
  `PARAGLIDE_LOCALE` (`useLocale`/`switchLocale`); switcher chuẩn là
  `LanguageSwitcher` (`src/lib/i18n/language-switcher.tsx`).
- Thêm copy mới: cập nhật mọi `messages/{locale}.json` trong `project.inlang/settings.json`
  trong cùng change. Danh sách chỉ có locale gốc thì không thêm ngôn ngữ khác.
  Thêm/gỡ locale bằng `/an-i18n`. `pnpm test` chạy parity test.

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

- Flat config `eslint.config.mjs`: `typescript-eslint`, `eslint-plugin-react`,
  `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y` — liệt kê rule tường
  minh, đúng bộ rule và mức độ của preset `eslint-config-next` cũ trừ các rule
  `@next/next/*` (chỉ dành cho Next) và `import/no-anonymous-default-export`.
- `@typescript-eslint/no-explicit-any: warn`, `react/no-unescaped-entities: warn`.
- Override có chủ đích cho `data-table`/`data-grid`/`table` + `src/hooks/{table,data-grid}`
  (port nguyên trạng từ tablecn, không có eslint upstream): tắt một số rule
  `react-hooks/*` và `@typescript-eslint/no-empty-object-type`. Không mở rộng
  danh sách tắt.
- Global ignores: `src/routeTree.gen.ts` (sinh tự động), `.output/**`,
  `.tanstack/**`, `.nitro/**`, `.claude/**`.

### Prettier

- Format toàn bộ `**/*.{ts,tsx}`; plugin `prettier-plugin-tailwindcss` sort class.
- Chạy `pnpm format`.

## Pre-commit / Pre-push

- `pnpm lint` + `pnpm typecheck` + `pnpm test` trước commit; `pnpm test:e2e`
  trước push khi đổi route, auth hay head.
- Conventional Commits; message mô tả thay đổi, không reference AI.
- **Không commit `.env`, secret, key**; không commit artifact sinh ra
  (`.output`, `.tanstack`, `.nitro`, `tsconfig.tsbuildinfo`). `src/routeTree.gen.ts`
  thì commit (router cần nó để typecheck).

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
| Messages parity fail | `pnpm test src/lib/i18n/messages-parity.test.ts` |
| Thiếu chuỗi UI sau khi thêm key | Kiểm tra đã thêm cả `vi` và `en` trong cùng change |
