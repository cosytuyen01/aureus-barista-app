# Repomix Navigation Instructions — Next.js Template

## Project Context
Frontend-first Next.js template (App Router). Chạy được không cần backend: đăng nhập và dữ liệu module mặc định dùng mock (`NEXT_PUBLIC_USE_MOCK*`, mặc định bật); bật backend thật bằng env (`API_PROXY_TARGET` + tắt mock). Dữ liệu không phân chia theo đơn vị — không thêm tầng scope riêng khi chưa có yêu cầu.
**Stack:** Next.js App Router · TypeScript strict · TanStack Query · Zustand · Tailwind v4 + shadcn/ui · pnpm

---

## Architecture Layers (top → bottom)

```
src/app/            → Routes (App Router): route groups (landing), (public), app, dev; API routes BFF
src/app/api/proxy/  → BFF proxy chuyển tiếp tới backend (API_PROXY_TARGET)
src/features/        → Domain modules: app/dashboard, app/users, auth, landing
src/components/     → Shared UI theo category: layout, data-table, data-grid, feedback, …
src/lib/            → Hạ tầng dùng chung: api, query, i18n, auth, monitoring
src/store/          → Zustand global UI state (appearance, modal-flags)
src/config/         → Cấu hình: roles, routes, nav, portal-access, env, site
```

**Dependency rule:** Route trong `src/app/` chỉ orchestrate — render screen của module tương ứng (`src/app/app/users/page.tsx` → `UsersListScreen`); logic nghiệp vụ nằm trong `src/features/<area>/`.

---

## Key Patterns

| Pattern | Location | Notes |
|---------|----------|-------|
| Mock/API switch tại barrel | `src/features/*/services/index.ts` | Chọn nguồn dữ liệu theo `APP_USE_MOCK`; caller chỉ phụ thuộc service contract |
| BFF proxy | `src/app/api/proxy/[...path]` | Trình duyệt gọi `/api/proxy`; chuyển tiếp tới `API_PROXY_TARGET` |
| Token mock tự ký | `JWT_SECRET` | Bắt buộc khi `NEXT_PUBLIC_USE_MOCK_AUTH=true`; app giải mã, không kiểm chữ ký |
| TanStack Query | `src/lib/query/` + `src/features/*/hooks/` | Query keys trong `*-keys.ts` của module |
| Zustand singleton | `src/store/`, `src/features/*/stores/` | Global UI state; selector `useXxxContext` |
| i18n VI/EN | `src/lib/i18n/dictionaries/` | Chuỗi user-facing đi qua `@/lib/i18n`; thêm copy thì cập nhật cả VI và EN |

---

## Navigation Guide

**Find a route:** `page.tsx` dưới `src/app/**` — entry `src/config/routes.ts` + nav config `src/config/nav/`.

**Find a module service:** contract trong `src/features/<area>/types/`, triển khai trong `src/features/<area>/services/` + `mocks/`.

**Find a query hook:** `use-*-query.ts` trong `src/features/*/hooks/`, keys trong `*-keys.ts`.

**Find shared UI:** `src/components/{category}/` trước khi tạo mới.

**Find config:** `src/config/` — `roles.ts` (vai trò `Admin`, `User`), `portal-access.ts`, `env.ts`.

---

## Naming Conventions

- **Files:** kebab-case, nêu mục đích (`users-list-desktop.tsx`, `user-form-schema.ts`)
- **Screens:** `*-screen.tsx` (full page), `*-sheet.tsx` (sheet/modal), `*-desktop.tsx` / `*-mobile.tsx` (biến thể responsive)
- **Hooks:** `use-<entity>-query.ts`, keys trong `<entity>-keys.ts`
- **Services:** `<entity>-service.ts` (contract) + `mocks/<entity>-mock-service.ts` (dữ liệu mẫu)
- **State:** `<entity>-store.ts` (Zustand), schemas trong `schemas/`

---

## Critical Constraints

- **Không tạo file song song** `v2`/`enhanced` — sửa file hiện có trực tiếp.
- **LOC:** components/hooks ≤ 500, pages/layouts/modules ≤ 700, config/generated ≤ 1000.
- **Mock-first:** template chạy được không cần backend; không viết code giả định backend đã có.
- **i18n:** chuỗi user-facing qua `@/lib/i18n`; VI và EN cập nhật trong cùng thay đổi.
- **TypeScript strict:** `pnpm tsc --noEmit` trước khi commit.

---

## Common Entry Points

- `src/app/layout.tsx` — root layout
- `src/app/providers.tsx` — tree-scoped providers (query client, theme, locale)
- `src/lib/api/handle-api.ts` — chuẩn hoá response/lỗi API
- `src/lib/query/query-client.ts` — query client + cache tiers
- `src/config/roles.ts` — vai trò `Admin`, `User`
- `src/app/dev/layout.tsx` — gate Dev Portal theo role
