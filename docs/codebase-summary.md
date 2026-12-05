---
report_type: codebase-summary
status: current
last_updated: 2026-11-01
---

# Codebase Summary

Template khởi điểm chạy **TanStack Start** (TanStack Router file-based, SSR, Vite 8 + Nitro) + React 19 + TypeScript 5 (strict), cập nhật theo cây `src/` thật ngày 2026-11-01 sau khi bỏ Next.js. Landing công khai `/`, đăng nhập `/auth/login/`, App Portal (`/dashboard/`, `/users/`) và Dev Portal (`/monitoring/`, `/feature-flags/`, `/ui-kit/*/`) trên một origin — chạy được hoàn toàn bằng mock (`VITE_USE_MOCK_AUTH` + `VITE_USE_MOCK` mặc định `true`).

## Cây thư mục `src/` (2 cấp)

```text
src/
├── routes/             # Route file-based (TanStack Router) — sinh src/routeTree.gen.ts
│   ├── __root.tsx      # Document: head/meta, font, theme init script, RootProviders, Toaster
│   ├── _landing.tsx    # Layout landing (LandingShell + footer); _landing.index.tsx = `/`
│   ├── auth.login.tsx  # `/auth/login/` — validateSearch lọc `redirect`, đã đăng nhập thì chuyển portal
│   ├── _app.tsx        # App Portal (layout pathless): beforeLoad gate + ProtectedShell; _app.{dashboard,users}.tsx
│   ├── _dev.tsx        # Dev Portal (chỉ Admin); _dev.{monitoring,feature-flags,ui-kit.*}.tsx
│   ├── app.$.tsx, dev.$.tsx  # `/app/*`, `/dev/*` → redirect path sạch
│   ├── $.tsx           # URL lạ: chưa đăng nhập → login, đã đăng nhập → 404
│   ├── api.proxy.$.ts  # Server route proxy cho module chưa có server function
│   ├── robots[.]txt.ts, sitemap[.]xml.ts  # Server route SEO
│   └── -components/dev/  # Showcase + màn chỉ route dev dùng (tiền tố `-` = không thành route)
├── router.tsx          # getRouter(): QueryClient (server: mỗi request; client: singleton), trailingSlash "always"
├── start.ts            # Request middleware: 308 thêm `/`, CSRF cho server function
├── providers/          # root-providers.tsx (Locale → Theme → Tooltip), table-localization-bridge.tsx
├── styles/             # globals.css — Tailwind v4 + design tokens oklch
├── features/           # Đơn vị code chính, chia theo domain
│   ├── auth/           # Đăng nhập, phiên, cookie app_*, server function, cổng portal, mock users
│   ├── landing/        # Nội dung trang chủ
│   └── app/            # Module nghiệp vụ sau đăng nhập
│       ├── dashboard/  # Màn chào trung tính (screens/dashboard-screen.tsx)
│       └── users/      # Module mẫu đầy đủ — khuôn để nhân bản module mới
├── components/         # UI dùng chung, chia category
│   ├── ui/             # Primitives shadcn (base-mira) bọc Base UI; slot.tsx, overlay-events.tsx
│   ├── data-display/   # AppAvatar, AppBadge, AppStepper, AppTree, BadgeStatus, EmptyState…
│   ├── data-entry/     # AppInput, AppRadioGroup, AppSlider, AppCommand, FormField, SearchInput…
│   ├── data-table/     # Bảng "tự chứa" (toolbar/filter/pagination/excel) — dùng cho list admin
│   ├── data-grid/      # Lưới ô (spreadsheet-like) + undo/redo
│   ├── table/          # Chrome bảng dùng chung: settings, excel, visibility, density
│   ├── feedback/       # AppDialog, AppSheet, AppSkeleton, ScreenQueryError, RouterProgressBar…
│   ├── general/        # AppButton, AppHeading, ActionsButton, AppTitle…
│   ├── layout/         # AppCard, AppContentShell, AppToolBar, MobilePageShell, ChartCard…
│   ├── navigation/     # AppLink (href chuỗi → Router Link), NavMenuBar
│   ├── illustrations/  # Empty/error/loading states vẽ sẵn
│   ├── reui/           # Widget port từ registry reui
│   ├── shadcn-space/   # Widget port từ registry shadcn-space
│   ├── dev/            # Tooling dev-only (agentation)
│   ├── examples/       # Ví dụ compose cho registry shadcn
│   └── theme-provider.tsx  # Theme light/dark/system in-repo (thay next-themes) + phím `d`
├── lib/                # Hạ tầng dùng chung
│   ├── api/            # axios, backend-client.server (server function → backend), server-fn-call, ApiRequestError
│   ├── auth/           # Giải mã claims, login-redirect chống open-redirect, public routes
│   ├── configs/        # Token class admin: admin-grid-tokens, admin-page-styles, admin-typography
│   ├── i18n/           # m/lookupMessage, useLocale/switchLocale, parity test (chuỗi ở messages/)
│   ├── mock/           # createMockStore, simulateLatency, query-rows (filter engine)
│   ├── monitoring/     # reportError — điểm cắm monitoring duy nhất
│   ├── query/          # query-client (browser singleton + server factory), CACHE_DURATIONS
│   ├── seo/            # pageTitle, createPageHead — head cho từng route
│   ├── table/          # admin-grid-surface, table-settings-kit, export, localization vi/en
│   └── navigation.ts   # Gateway điều hướng (useRouter/usePathname/useSearchParams/useParams) trên TanStack Router
├── hooks/              # Hooks dùng chung
│   ├── table/          # use-table-core, use-table-settings, use-table-prefs…
│   └── data-grid/      # use-data-grid (+ undo/redo), use-data-grid-store
├── config/             # Cấu hình app
│   ├── nav/            # Cấu hình menu từng portal (app/dev/landing) + nav-readiness
│   ├── env.ts          # Biến công khai (VITE_*) — an toàn cho trình duyệt
│   ├── env.server.ts   # Biến server-only (API_PROXY_TARGET, DEV_SECRET)
│   ├── roles.ts        # Vai trò Admin/User + CREATABLE_ROLES
│   ├── portal-access.ts# hasPortalAccess — quyền vào portal theo vai trò
│   ├── routes.ts       # APP_ROUTES — URL các trang đã có route
│   ├── site.ts         # Tên, mô tả, URL — điểm đổi branding
│   └── appearance.ts   # Kiểu sidebar + brand color (data-attribute + localStorage)
├── layouts/            # Shell bố cục
│   ├── landing/        # Shell landing (header/footer/mobile nav)
│   ├── protected/      # Shell sau đăng nhập: sidebar, header, user menu, mobile bottom nav
│   └── master-detail-layout/  # Bố cục master-detail cho list + detail
├── store/              # Zustand singleton cấp app
│   ├── appearance-store.ts    # Kiểu sidebar + brand (ghi data-* trên <html>)
│   └── modal-flags.ts         # Helper cờ mở/đóng modal cho store module
└── types/              # Type dùng chung: table.ts, data-table.ts, data-grid.ts, pagination.ts
```

## Entry file quan trọng

| File | Vai trò |
| --- | --- |
| `src/routes/__root.tsx` + `src/providers/root-providers.tsx` | Document + chuỗi providers (QueryClient do router cấp → Locale → Theme → Tooltip) |
| `src/router.tsx` | `getRouter()`, QueryClient theo request, error/not-found mặc định |
| `src/start.ts` | 308 thêm `/` cuối; CSRF middleware cho server function |
| `src/features/auth/lib/portal-gate.ts` | `resolvePortalGate` — cổng `beforeLoad` của `_app`/`_dev` |
| `src/features/auth/server/auth-functions.ts` | `loginFn`, `refreshFn`, `logoutFn`, `logoutAllFn`, `meFn`, `getSessionFn`, `getPortalStateFn` |
| `src/config/env.ts` / `env.server.ts` | `APP_AUTH_USE_MOCK`, `APP_USE_MOCK`, `APP_ENV`, `APP_SHOW_ERROR_DETAILS`, `APP_API_BASE_URL` / `APP_API_TARGET`, `APP_DEV_SECRET` |
| `src/config/roles.ts` | `ROLES`, `pickPrimaryRole`, `CREATABLE_ROLES` (Admin tạo Admin/User) |
| `src/config/portal-access.ts` | `hasPortalAccess(roles, portal)` — app mở cho mọi vai trò, dev chỉ `Admin` |
| `src/config/routes.ts` | `APP_ROUTES` + `routeWithQuery` — code điều hướng không viết tay URL |
| `src/config/site.ts` | Branding: tên, mô tả, URL — một chỗ duy nhất |
| `src/config/nav/` | Menu từng portal; thêm trang mới phải khai vào đây |
| `src/features/auth/constants.ts` | Tên cookie `app_*`, path hẹp `REFRESH_COOKIE_PATH = "/_serverFn"`, `authKeys` |
| `src/lib/api/axios.ts` | axios client (module chưa chuyển) qua `/api/proxy` + refresh rotation |
| `src/lib/api/backend-client.server.ts` | `callBackend` cho server function; helper forward dùng chung với proxy route |
| `src/lib/query/query-client.ts` | `createBrowserQueryClient` (singleton), `createServerQueryClient`, `CACHE_DURATIONS` |
| `src/features/app/users/services/index.ts` | Barrel chọn mock/API theo `APP_USE_MOCK` — khuôn cutover backend |
| `src/features/app/users/hooks/user-keys.ts` | Khuôn cấu trúc query key (`root`/`lists`/`listParams`/`infinite`) |

## Route hiện có

> Bảng route → screen → họ màn chuẩn nằm ở [`source-inventory.md`](source-inventory.md) §2; hồ sơ từng màn ở [`screens/`](screens/README.md). Bảng dưới chỉ là tóm tắt file.

| URL | File | Ghi chú |
| --- | --- | --- |
| `/` | `src/routes/_landing.index.tsx` | Landing tối giản, công khai; canonical + JSON-LD |
| `/auth/login/` | `src/routes/auth.login.tsx` | Công khai; đăng nhập xong về `redirect` hợp lệ hoặc `/dashboard/` |
| `/dashboard/` | `src/routes/_app.dashboard.tsx` | Màn chào — `src/features/app/dashboard/screens/dashboard-screen.tsx` |
| `/users/` | `src/routes/_app.users.tsx` | List + tạo user (module `users`, mock mặc định); loader prefetch trang 1 |
| `/monitoring/` | `src/routes/_dev.monitoring.tsx` | Dev Portal, chỉ `Admin`; chế độ dữ liệu + `NODE_ENV` |
| `/feature-flags/` | `src/routes/_dev.feature-flags.tsx` | Dev Portal, chỉ `Admin`; bảng quyền theo vai trò |
| `/ui-kit/{stepper,radio-group,slider,tree,error-states}/` | `src/routes/_dev.ui-kit.*.tsx` | Showcase component + trạng thái lỗi mẫu |
| `/robots.txt`, `/sitemap.xml` | `src/routes/robots[.]txt.ts`, `src/routes/sitemap[.]xml.ts` | Sitemap chỉ liệt kê trang công khai |
| `/api/proxy/*` | `src/routes/api.proxy.$.ts` | Proxy dữ liệu cho module chưa chuyển sang server function |

URL không có `/` cuối nhận 308 sang bản có `/` (`src/start.ts`). `/app/*` và `/dev/*` chỉ còn redirect về path sạch.

## Cấu trúc module chuẩn (khuôn `src/features/app/users/`)

| Thư mục | Vai trò |
| --- | --- |
| `screens/` | Màn ghép cuối (orchestration) — route file chỉ import screen |
| `components/` | UI module-scoped: list desktop/mobile, sheet + form |
| `hooks/` | Query/mutation hooks + `user-keys.ts` (query key) + `usersListQueryOptions` cho loader |
| `services/` | Contract `IUserService` + adapter API; `index.ts` là điểm duy nhất chọn mock/API theo `APP_USE_MOCK` |
| `server/` | Server function của module (`user-functions.ts`) — input kiểm bằng zod, gọi `callBackend` |
| `mocks/` | Mock service + dữ liệu demo |
| `schemas/` | Zod schema (form + filter) |
| `stores/` | Zustand module-scoped (`users-store.ts`, cờ modal qua `modal-flags`) |
| `types/` | Type + interface service |
| `lib/` | Helper nội bộ module (columns, format) |

Auth có thêm `providers/` (AuthSessionProvider) và `server/` (server function, cookie store `*.server.ts`).

## Cấu hình chính

- **Env** (`.env.example`): công khai đọc tại `src/config/env.ts` — `VITE_APP_ENV` (development/staging/production, fail-closed về production), `VITE_USE_MOCK_AUTH`, `VITE_USE_MOCK` (mặc định `true`), `VITE_SITE_URL` (URL công khai, mặc định `https://example.com/`), `VITE_API_BASE_URL` (mặc định `/api/proxy`); server-only — `API_PROXY_TARGET`, `DEV_SECRET` (`src/config/env.server.ts`), `JWT_SECRET` (ký token mock), `REFRESH_TOKEN_MAX_AGE_DAYS`. Biến `VITE_*` được nhúng lúc build.
- **Vite** (`vite.config.ts`): port 3005; plugin `tanstackStart`, `nitro`, `@vitejs/plugin-react`, `vite-plugin-svgr` (`import Icon from "./x.svg?react"`), `@tailwindcss/vite`.
- **TLS dev**: `backend-client.server.ts` bỏ TLS verify chỉ khi không phải production (`NODE_TLS_REJECT_UNAUTHORIZED=0`).
- **i18n**: Paraglide JS; locale mặc định `vi`, cookie `PARAGLIDE_LOCALE`; chuỗi `messages/{vi,en}.json`; parity kiểm trong `pnpm test`.
- **CI**: `.github/workflows/pr-check.yml` chạy lint, typecheck, build, unit test + parity, và contract suite trên production build (mock) cho PR vào `main`/`staging`.
- **Deploy**: `.github/workflows/deploy-vps-{prod,beta}.yml` → `scripts/deploy.sh` (PM2 + Nginx, chạy `.output/server/index.mjs`); mẫu PM2 `scripts/ecosystem.config.example.cjs`; hướng dẫn ở `docs/deployment/README.md`.

## Lệnh thường dùng

```bash
pnpm install       # cài phụ thuộc (pnpm 10+, Node 24)
pnpm dev           # dev server :3005
pnpm typecheck     # tsc --noEmit — bắt buộc sạch trước commit
pnpm lint          # eslint
pnpm test          # vitest
pnpm test:e2e      # playwright contract (CONTRACT_BASE_URL để đổi đích)
pnpm format        # prettier
pnpm build         # production build → .output/
pnpm start         # node .output/server/index.mjs
pnpm i18n:compile  # biên dịch messages/ ra src/paraglide/
```
