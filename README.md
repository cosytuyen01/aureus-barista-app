# nextjs-init-template

Template khởi điểm cho ứng dụng quản trị React chạy trên **TanStack Start** (SSR, Vite, Nitro): có sẵn đăng nhập (JWT + cookie httpOnly), phân quyền theo vai trò, hai portal (app + dev) trên cùng một origin và một module mẫu chạy bằng mock — clone là chạy, chưa cần backend.

> Tên repo giữ nguyên từ thời Next.js; mã nguồn đã chuyển hẳn sang TanStack Start.

Khi backend thật sẵn sàng, chỉ đổi nguồn dữ liệu ở service barrel của từng module; UI, hook và query key giữ nguyên.

## Có gì sẵn

- **TanStack Start + TanStack Router (file-based) + React 19 + TypeScript 5 (strict)**; Vite 8 + Nitro (Node server); Tailwind v4 (`@tailwindcss/vite`) + shadcn (style `base-mira`, primitive Base UI); TanStack Query/Table/Virtual; Zustand; URL state trên search params của router (`src/lib/url-state/`); zod + react-hook-form; recharts; lucide-react; jose.
- **SSR mọi route**; route loader prefetch dữ liệu quan trọng (`/users/`) và gửi kèm HTML qua `setupRouterSsrQueryIntegration`.
- **Auth hoàn chỉnh bằng server function** (`src/features/auth/server/auth-functions.ts`): đăng nhập, refresh rotation, logout/logout-all, cookie httpOnly tiền tố `app_*`; refresh token chỉ gửi tới `/_serverFn`. CSRF middleware bật cho mọi server function (`src/start.ts`).
- **Cổng route**: layout pathless `_app` / `_dev` đọc phiên trên server trong `beforeLoad` (`src/features/auth/lib/portal-gate.ts`), trả `Cache-Control: private, no-store`.
- **Vai trò**: `Admin`, `User` (`src/config/roles.ts`). `Admin` tạo được user; `User` không tạo ai. Dev Portal chỉ `Admin` vào được.
- **App Portal**: `/dashboard/` (màn chào trung tính) và `/users/` — module mẫu đầy đủ: mock service, server function cho API thật, list desktop + mobile, form tạo trong sheet, query keys, service barrel chọn mock/API.
- **Dev Portal**: `/monitoring/`, `/feature-flags/`, `/ui-kit/*/` (showcase component + error states).
- **i18n VI/EN**: Paraglide JS, chuỗi ở `messages/{vi,en}.json`, API ở `src/lib/i18n/`; parity kiểm trong `pnpm test`.
- **Theme** light/dark/system không nháy (script init trong `<head>`, `src/components/theme-provider.tsx`).
- **Chạy được không cần backend**: `VITE_USE_MOCK_AUTH` và `VITE_USE_MOCK` mặc định `true`; token mock ký bằng `JWT_SECRET`.
- **Kiểm thử**: Vitest (logic thuần) + bộ Playwright contract (`tests/contract/`) chạy được trên mọi base URL qua `CONTRACT_BASE_URL`.
- **Deploy**: GitHub Actions → VPS (PM2 + Nginx) qua `scripts/deploy.sh`, tham số hoá theo [bộ tài liệu deploy](docs/deployment/README.md); mẫu PM2 ở `scripts/ecosystem.config.example.cjs`.

## Yêu cầu

- **Node 24** (khớp `.nvmrc`)
- **pnpm 10+** (khớp `packageManager` trong `package.json`; repo chỉ dùng pnpm)

## Chạy nhanh

```bash
pnpm install
cp .env.example .env.local
# Đổi JWT_SECRET thành chuỗi ngẫu nhiên, ví dụ: openssl rand -base64 32
pnpm dev
```

1. Mở <http://localhost:3005> — dev server chạy cổng **3005** (`server.port` trong `vite.config.ts`).
2. Đăng nhập bằng tài khoản mock trong `src/features/auth/mocks/auth-users.mock.ts` — mỗi vai trò một tài khoản, mật khẩu demo nằm trong file đó.
3. Bật backend thật: đặt `API_PROXY_TARGET` (ví dụ `https://api.example.com/api/v1`) và chuyển `VITE_USE_MOCK_AUTH=false`, `VITE_USE_MOCK=false` trong `.env.local`.

## Bắt đầu dự án mới

1. Đổi `name` và `description` trong `package.json`.
2. Đổi branding: `src/config/site.ts` (nơi duy nhất giữ tên, mô tả, URL), `public/logo/logo.svg`, `public/icon.svg`.
3. Đổi tiền tố cookie/storage nếu chạy chung localhost với app khác:
   - cookie `app_*` — `src/features/auth/constants.ts`;
   - `APPEARANCE_STORAGE_KEY` — `src/config/appearance.ts`;
   - `TABLE_PREFS_STORAGE_PREFIX` — `src/lib/table/table-settings-kit.ts`.
4. Đặt bộ vai trò thật trong `src/config/roles.ts` — mã vai trò phải khớp đúng chuỗi backend trả trong token.
5. Rà `.env.local`: đặt `VITE_APP_ENV` và `REFRESH_TOKEN_MAX_AGE_DAYS`; khi backend sẵn sàng, tắt cả hai cờ mock và đặt `API_PROXY_TARGET` (mục 3 ở trên).
6. Thay `/dashboard/` (hiện là màn chào tại `src/features/app/dashboard/screens/dashboard-screen.tsx`) và trang chủ landing bằng nội dung dự án.
7. Tạo module nghiệp vụ mới bám cấu trúc `src/features/app/users/`; nếu không dùng `users` thì xoá module + route `src/routes/_app.users.tsx` + mục menu trong `src/config/nav/`.
8. Cập nhật `CLAUDE.md` và `docs/` theo domain của dự án.
9. Thiết lập secrets/vars deploy theo [bộ tài liệu deploy](docs/deployment/README.md) (`APP_NAME` là bắt buộc).
10. `git init` và commit đầu tiên.

## Cấu trúc thư mục

```text
src/
├── routes/           # Route file-based của TanStack Router (sinh src/routeTree.gen.ts)
│   ├── __root.tsx    # Document, head, font, theme init, provider gốc
│   ├── _landing*.tsx # Trang công khai `/`
│   ├── auth.login.tsx
│   ├── _app*.tsx     # App Portal (cần đăng nhập): /dashboard/, /users/
│   ├── _dev*.tsx     # Dev Portal (chỉ Admin): /monitoring/, /feature-flags/, /ui-kit/*/
│   ├── api.proxy.$.ts, robots[.]txt.ts, sitemap[.]xml.ts  # server route
│   └── -components/  # Component chỉ route dùng (tiền tố `-` để không thành route)
├── router.tsx        # getRouter(): QueryClient theo request, trailing slash
├── start.ts          # Request middleware: 308 thêm `/`, CSRF cho server function
├── features/         # Đơn vị code chính: auth/, landing/, app/{dashboard,users}
├── components/       # UI dùng chung theo category (ui/, data-table/, feedback/, layout/…)
├── lib/              # api/, auth/, configs/, i18n/, mock/, monitoring/, query/, seo/, table/, url-state/
├── providers/        # Cây provider phía client
├── hooks/            # Hooks dùng chung: table/, data-grid/
├── config/           # env, env.server, roles, portal-access, routes, site, appearance, nav/
├── layouts/          # Shell: landing/, protected/, master-detail-layout/
├── store/            # Zustand singleton cấp app (appearance, modal flags)
├── styles/           # globals.css (Tailwind v4)
└── types/            # Type dùng chung (table, pagination)
```

Chi tiết từng thư mục: [docs/codebase-summary.md](docs/codebase-summary.md).

## Scripts

| Lệnh | Mô tả |
| --- | --- |
| `pnpm dev` | Dev server tại `http://localhost:3005` |
| `pnpm build` | Production build vào `.output/` |
| `pnpm start` | Chạy `node .output/server/index.mjs` (đọc `PORT`/`HOST`) |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` — bắt buộc sạch trước commit (CI kiểm lại) |
| `pnpm test` | Vitest (unit) |
| `pnpm test:e2e` | Playwright contract suite; đặt `CONTRACT_BASE_URL` để chạy trên bản build khác |
| `pnpm i18n:compile` | Biên dịch `messages/` ra `src/paraglide/` (typecheck/test tự chạy) |
| `pnpm format` | Prettier (kèm sort class Tailwind) |

## Tài liệu

| File | Nội dung |
| --- | --- |
| [docs/codebase-summary.md](docs/codebase-summary.md) | Cây thư mục, entry file, route hiện có |
| [docs/system-architecture.md](docs/system-architecture.md) | Kiến trúc: portal, server function, auth flow, phân tầng state |
| [docs/code-standards.md](docs/code-standards.md) | Quy ước code, LOC, TypeScript strict, lint |
| [docs/design-guidelines.md](docs/design-guidelines.md) | Design tokens, component pattern, a11y |
| [docs/api-reference-index.md](docs/api-reference-index.md) | Chỉ mục endpoint đã tích hợp (khởi điểm trống) |
| [docs/adr-001-state-boundary.md](docs/adr-001-state-boundary.md) | Quyết định phân tầng state |
| [docs/deployment/README.md](docs/deployment/README.md) | Deploy VPS qua GitHub Actions, PM2 và Nginx |
| [docs/api/](docs/api/) | Đặc tả contract auth/users + template soạn doc API |
