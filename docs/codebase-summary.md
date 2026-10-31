---
report_type: codebase-summary
status: current
last_updated: 2026-10-22
---

# Codebase Summary

Template Next.js khởi điểm, sinh lại từ cây `src/` thật ngày 2026-10-22. Một codebase Next.js 16 (App Router) + React 19 + TypeScript 5 (strict): landing công khai `/`, đăng nhập `/auth/login`, App Portal (`/dashboard`, `/users`) và Dev Portal (`/monitoring`, `/feature-flags`, `/ui-kit/*`) — chạy được hoàn toàn bằng mock (`NEXT_PUBLIC_USE_MOCK_AUTH` + `NEXT_PUBLIC_USE_MOCK` mặc định `true`).

## Cây thư mục `src/` (2 cấp)

```text
src/
├── app/                # Next.js App Router — route groups + BFF route handlers
│   ├── (landing)/      # Trang công khai `/` — landing tối giản
│   ├── (public)/       # `/auth/login` — màn đăng nhập công khai
│   ├── api/            # BFF: api/auth/{login,logout,logout-all,me,refresh} + api/proxy/[...path]
│   ├── app/            # App Portal (cần đăng nhập): dashboard/, users/ + layout kiểm phiên
│   ├── dev/            # Dev Portal (chỉ Admin): monitoring/, feature-flags/, ui-kit/* + layout kiểm quyền
│   ├── providers/      # table-localization-bridge.tsx — đồng bộ nhãn bảng với i18n
│   ├── layout.tsx      # Root layout: fonts + providers + Toaster
│   ├── providers.tsx   # QueryClient → NuqsAdapter → LocaleProvider → theme
│   ├── globals.css     # Tailwind v4 + design tokens oklch
│   └── icon.svg        # Favicon
├── modules/            # Đơn vị code chính, chia theo domain
│   ├── auth/           # Đăng nhập, phiên, cookie app_*, BFF helpers, mock users
│   ├── landing/        # Nội dung trang chủ
│   └── app/            # Module nghiệp vụ sau đăng nhập
│       ├── dashboard/  # Màn chào trung tính (screens/dashboard-screen.tsx)
│       └── users/      # Module mẫu đầy đủ — khuôn để nhân bản module mới
├── components/         # UI dùng chung, chia category
│   ├── ui/             # Primitives shadcn base-nova (48 file)
│   ├── data-display/   # AppAvatar, AppBadge, AppStepper, AppTree, BadgeStatus, EmptyState…
│   ├── data-entry/     # AppInput, AppRadioGroup, AppSlider, AppCommand, FormField, SearchInput…
│   ├── data-table/     # Bảng "tự chứa" (toolbar/filter/pagination/excel) — dùng cho list admin
│   ├── data-grid/      # Lưới ô (spreadsheet-like) + undo/redo
│   ├── table/          # Chrome bảng dùng chung: settings, excel, visibility, density
│   ├── feedback/       # AppDialog, AppSheet, AppSkeleton, ScreenQueryError, ScreenForbidden…
│   ├── general/        # AppButton, AppHeading, ActionsButton, AppTitle…
│   ├── layout/         # AppCard, AppContentShell, AppToolBar, MobilePageShell, ChartCard…
│   ├── navigation/     # NavMenuBar
│   ├── illustrations/  # Empty/error/loading states vẽ sẵn
│   ├── reui/           # Widget port từ registry reui
│   ├── shadcn-space/   # Widget port từ registry shadcn-space
│   ├── dev/            # Tooling dev-only (agentation)
│   └── examples/       # Ví dụ compose cho registry shadcn
├── lib/                # Hạ tầng dùng chung
│   ├── api/            # axios dual instance, ApiRequestError, handleApiError, rawApi
│   ├── auth/           # Giải mã claims, login-redirect chống open-redirect, public routes
│   ├── configs/        # Token class admin: admin-grid-tokens, admin-page-styles, admin-typography
│   ├── i18n/           # LocaleProvider, useT, từ điển vi/en, script kiểm parity
│   ├── mock/           # createMockStore, simulateLatency, query-rows (filter engine)
│   ├── monitoring/     # reportError — điểm cắm monitoring duy nhất
│   ├── query/          # query-client dùng chung, CACHE_DURATIONS, LIST_QUERY_DEFAULTS
│   ├── table/          # admin-grid-surface, table-settings-kit, export, localization vi/en
├── hooks/              # Hooks dùng chung
│   ├── table/          # use-table-core, use-table-settings, use-table-prefs…
│   └── data-grid/      # use-data-grid (+ undo/redo), use-data-grid-store
├── config/             # Cấu hình app
│   ├── nav/            # Cấu hình menu từng portal (app/dev/landing) + nav-readiness
│   ├── env.ts          # Điểm đọc biến môi trường duy nhất
│   ├── roles.ts        # Vai trò Admin/User + CREATABLE_ROLES
│   ├── portal-access.ts# hasPortalAccess — quyền vào portal theo vai trò
│   ├── routes.ts       # APP_ROUTES — URL các trang đã có page.tsx
│   ├── site.ts         # Tên, mô tả, URL — điểm đổi branding
│   └── appearance.ts   # Kiểu sidebar + brand color (data-attribute + localStorage)
├── layouts/            # Shell bố cục
│   ├── landing/        # Shell landing (header/footer/mobile nav)
│   ├── protected/      # Shell sau đăng nhập: sidebar, header, user menu, mobile bottom nav
│   └── master-detail-layout/  # Bố cục master-detail cho list + detail
├── store/              # Zustand singleton cấp app
│   ├── appearance-store.ts    # Kiểu sidebar + brand (ghi data-* trên <html>)
│   └── modal-flags.ts         # Helper cờ mở/đóng modal cho store module
├── types/              # Type dùng chung: table.ts, data-table.ts, data-grid.ts, pagination.ts
└── proxy.ts            # Cổng Edge: chặn route chưa đăng nhập, phân portal, chặn dev portal
```

## Entry file quan trọng

| File | Vai trò |
| --- | --- |
| `src/app/layout.tsx` + `src/app/providers.tsx` | Root layout + chuỗi providers (Query → Nuqs → Locale → Theme) |
| `src/proxy.ts` | Cổng Edge: redirect `/auth/login` khi chưa có phiên; dev portal chỉ `Admin` |
| `src/config/env.ts` | `APP_AUTH_USE_MOCK`, `APP_USE_MOCK`, `APP_ENV`, `APP_SHOW_ERROR_DETAILS`, `APP_API_TARGET` |
| `src/config/roles.ts` | `ROLES`, `pickPrimaryRole`, `CREATABLE_ROLES` (Admin tạo Admin/User) |
| `src/config/portal-access.ts` | `hasPortalAccess(roles, portal)` — app mở cho mọi vai trò, dev chỉ `Admin` |
| `src/config/routes.ts` | `APP_ROUTES` + `routeWithQuery` — code điều hướng không viết tay URL |
| `src/config/site.ts` | Branding: tên, mô tả, URL — một chỗ duy nhất |
| `src/config/nav/` | Menu từng portal; thêm trang mới phải khai vào đây |
| `src/modules/auth/constants.ts` | Tên cookie `app_accessToken` / `app_refreshToken` / `app_authState` / `app_sessionId` |
| `src/modules/auth/server/auth-session.ts` | `getServerSession` — phiên phía server cho layout |
| `src/lib/api/axios.ts` | axios public/client + refresh rotation |
| `src/lib/query/query-client.ts` | Query client dùng chung, `CACHE_DURATIONS`, retry theo `ApiErrorKind` |
| `src/modules/app/users/services/index.ts` | Barrel chọn mock/API theo `APP_USE_MOCK` — khuôn cutover backend |
| `src/modules/app/users/hooks/user-keys.ts` | Khuôn cấu trúc query key (`root`/`lists`/`listParams`/`infinite`) |

## Route hiện có

| URL | File | Ghi chú |
| --- | --- | --- |
| `/` | `src/app/(landing)/page.tsx` | Landing tối giản, công khai |
| `/auth/login` | `src/app/(public)/auth/login/page.tsx` | Công khai; đăng nhập xong về `/dashboard` |
| `/dashboard` | `src/app/app/dashboard/page.tsx` | Màn chào — `src/modules/app/dashboard/screens/dashboard-screen.tsx` |
| `/users` | `src/app/app/users/page.tsx` | List + tạo user (module `users`, mock mặc định) |
| `/monitoring` | `src/app/dev/monitoring/page.tsx` | Dev Portal, chỉ `Admin` |
| `/feature-flags` | `src/app/dev/feature-flags/page.tsx` | Dev Portal, chỉ `Admin`; bảng quyền theo vai trò |
| `/ui-kit/{stepper,radio-group,slider,tree,error-states}` | `src/app/dev/ui-kit/*/page.tsx` | Showcase component + trạng thái lỗi mẫu |

BFF route handlers: `src/app/api/auth/{login,logout,logout-all,me,refresh}/route.ts` và `src/app/api/proxy/[...path]/route.ts`.

## Cấu trúc module chuẩn (khuôn `src/modules/app/users/`)

| Thư mục | Vai trò |
| --- | --- |
| `screens/` | Màn ghép cuối (orchestration) — page chỉ import screen qua barrel |
| `components/` | UI module-scoped: list desktop/mobile, sheet + form |
| `hooks/` | Query/mutation hooks + `user-keys.ts` (query key) |
| `services/` | Contract `IUserService` + adapter API; `index.ts` là điểm duy nhất chọn mock/API theo `APP_USE_MOCK` |
| `mocks/` | Mock service + dữ liệu demo |
| `schemas/` | Zod schema (form + filter) |
| `stores/` | Zustand module-scoped (`users-store.ts`, cờ modal qua `modal-flags`) |
| `types/` | Type + interface service |
| `lib/` | Helper nội bộ module (columns, format) |

Auth có thêm `providers/` (AuthSessionProvider) và `server/` (auth-session) vì chứa provider tree-scoped và helper server-only.

## Cấu hình chính

- **Env** (`.env.example`, đọc tại `src/config/env.ts`): `NEXT_PUBLIC_APP_ENV` (development/staging/production, fail-closed về production), `NEXT_PUBLIC_USE_MOCK_AUTH`, `NEXT_PUBLIC_USE_MOCK` (mặc định `true`), `NEXT_PUBLIC_API_BASE_URL` (mặc định `/api/proxy`), `API_PROXY_TARGET`, `JWT_SECRET` (ký token mock), `REFRESH_TOKEN_MAX_AGE_DAYS`.
- **Next config**: `trailingSlash: true`; `.svg` qua `@svgr/webpack` (webpack + turbopack); `images.remotePatterns` rỗng — chỉ dùng ảnh trong `public/`; tự bỏ TLS verify chỉ khi dev (`NODE_TLS_REJECT_UNAUTHORIZED=0`).
- **i18n**: locale qua cookie `NEXT_LOCALE`, mặc định `vi`; từ điển `src/lib/i18n/dictionaries/{vi,en}/`; parity kiểm bằng `node src/lib/i18n/verify-dictionary-parity.mjs`.
- **CI**: `.github/workflows/pr-check.yml` chạy `pnpm lint` + `pnpm typecheck` + `pnpm build` trên PR vào `main`/`staging`.
- **Deploy**: `.github/workflows/deploy-vps-{prod,beta}.yml` → `scripts/deploy.sh` (PM2 + Nginx); tham số theo `docs/deployment-guide.md`.

## Lệnh thường dùng

```bash
pnpm install       # cài phụ thuộc (pnpm 10+, Node 24)
pnpm dev           # dev server :3005
pnpm typecheck     # tsc --noEmit — bắt buộc sạch trước commit
pnpm lint          # eslint
pnpm format        # prettier
pnpm build         # production build
node src/lib/i18n/verify-dictionary-parity.mjs  # kiểm parity từ điển vi/en
```
