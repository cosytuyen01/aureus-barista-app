# nextjs-init-template

Template khởi điểm cho ứng dụng quản trị Next.js: có sẵn đăng nhập (JWT + cookie httpOnly), phân quyền theo vai trò, hai portal (app + dev) và một module mẫu chạy bằng mock — clone là chạy, chưa cần backend.

Khi backend thật sẵn sàng, chỉ đổi nguồn dữ liệu ở service barrel của từng module; UI, hook và query key giữ nguyên.

## Có gì sẵn

- **Next.js 16 (App Router) + React 19 + TypeScript 5 (strict)**; Tailwind v4 + shadcn base-nova; TanStack Query/Table/Virtual; Zustand; nuqs; zod + react-hook-form; recharts; lucide-react; jose.
- **Auth hoàn chỉnh**: đăng nhập, refresh rotation, cookie httpOnly tiền tố `app_*`, cổng `src/proxy.ts` + layout server kiểm tra lần hai bằng `hasPortalAccess`.
- **Vai trò**: `Admin`, `User` (`src/config/roles.ts`). `Admin` tạo được user; `User` không tạo ai. Dev Portal chỉ `Admin` vào được.
- **App Portal**: `/dashboard` (màn chào trung tính) và `/users` — module mẫu đầy đủ: mock service, list desktop + mobile, form tạo trong sheet, query keys, service barrel chọn mock/API.
- **Dev Portal**: `/monitoring`, `/feature-flags`, `/ui-kit/*` (showcase component + error states).
- **i18n VI/EN**: `src/lib/i18n/`, kiểm parity bằng `node src/lib/i18n/verify-dictionary-parity.mjs`.
- **Chạy được không cần backend**: `NEXT_PUBLIC_USE_MOCK_AUTH` và `NEXT_PUBLIC_USE_MOCK` mặc định `true`; token mock ký bằng `JWT_SECRET`.
- **Deploy**: GitHub Actions → VPS (PM2 + Nginx) qua `scripts/deploy.sh`, tham số hoá theo `docs/deployment-guide.md`.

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

1. Mở <http://localhost:3005> — dev server chạy cổng **3005** (script `dev` trong `package.json`), redirect sang `/auth/login`.
2. Đăng nhập bằng tài khoản mock trong `src/modules/auth/mocks/auth-users.mock.ts` — mỗi vai trò một tài khoản, mật khẩu demo nằm trong file đó.
3. Bật backend thật: đặt `API_PROXY_TARGET` (ví dụ `https://api.example.com/api/v1`) và chuyển `NEXT_PUBLIC_USE_MOCK_AUTH=false`, `NEXT_PUBLIC_USE_MOCK=false` trong `.env.local`.

## Bắt đầu dự án mới

1. Đổi `name` và `description` trong `package.json`.
2. Đổi branding: `src/config/site.ts` (nơi duy nhất giữ tên, mô tả, URL), `public/logo/logo.svg`, `src/app/icon.svg`.
3. Đổi tiền tố cookie/storage nếu chạy chung localhost với app khác:
   - cookie `app_*` — `src/modules/auth/constants.ts`;
   - `APPEARANCE_STORAGE_KEY` — `src/config/appearance.ts`;
   - `TABLE_PREFS_STORAGE_PREFIX` — `src/lib/table/table-settings-kit.ts`.
4. Đặt bộ vai trò thật trong `src/config/roles.ts` — mã vai trò phải khớp đúng chuỗi backend trả trong token.
5. Rà `.env.local`: đặt `NEXT_PUBLIC_APP_ENV` và `REFRESH_TOKEN_MAX_AGE_DAYS`; khi backend sẵn sàng, tắt cả hai cờ mock và đặt `API_PROXY_TARGET` (mục 3 ở trên).
6. Thay `/dashboard` (hiện là màn chào tại `src/modules/app/dashboard/screens/dashboard-screen.tsx`) và trang chủ landing bằng nội dung dự án.
7. Tạo module nghiệp vụ mới bám cấu trúc `src/modules/app/users/`; nếu không dùng `users` thì xoá module + route `src/app/app/users/` + mục menu trong `src/config/nav/`.
8. Cập nhật `CLAUDE.md` và `docs/` theo domain của dự án.
9. Thiết lập secrets/vars deploy theo `docs/deployment-guide.md` (`APP_NAME` là bắt buộc).
10. `git init` và commit đầu tiên.

## Cấu trúc thư mục

```text
src/
├── app/              # Next.js App Router
│   ├── (landing)/    # Trang công khai `/` (landing tối giản)
│   ├── (public)/     # `/auth/login`
│   ├── api/          # BFF: api/auth/* + api/proxy/[...path]
│   ├── app/          # App Portal (cần đăng nhập): /dashboard, /users
│   ├── dev/          # Dev Portal (chỉ Admin): /monitoring, /feature-flags, /ui-kit/*
│   └── providers/    # Bridge localization cho bảng
├── modules/          # Đơn vị code chính: auth/, landing/, app/{dashboard,users}
├── components/       # UI dùng chung theo category (ui/, data-table/, feedback/, layout/…)
├── lib/              # api/, auth/, configs/, i18n/, mock/, monitoring/, query/, table/, url-state/
├── hooks/            # Hooks dùng chung: table/, data-grid/
├── config/           # env, roles, portal-access, routes, site, appearance, nav/
├── layouts/          # Shell: landing/, protected/, master-detail-layout/
├── store/            # Zustand singleton cấp app (appearance, modal flags)
├── types/            # Type dùng chung (table, pagination)
└── proxy.ts          # Cổng Edge: chặn route chưa đăng nhập, phân portal theo vai trò
```

Chi tiết từng thư mục: [docs/codebase-summary.md](docs/codebase-summary.md).

## Scripts

| Lệnh | Mô tả |
| --- | --- |
| `pnpm dev` | Dev server tại `http://localhost:3005` |
| `pnpm build` | Production build |
| `pnpm start` | Chạy production build đã build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` — bắt buộc sạch trước commit (CI kiểm lại) |
| `pnpm format` | Prettier (kèm sort class Tailwind) |

## Tài liệu

| File | Nội dung |
| --- | --- |
| [docs/codebase-summary.md](docs/codebase-summary.md) | Cây thư mục, entry file, route hiện có |
| [docs/system-architecture.md](docs/system-architecture.md) | Kiến trúc: portal, BFF, auth flow, phân tầng state |
| [docs/code-standards.md](docs/code-standards.md) | Quy ước code, LOC, TypeScript strict, lint |
| [docs/design-guidelines.md](docs/design-guidelines.md) | Design tokens, component pattern, a11y |
| [docs/api-reference-index.md](docs/api-reference-index.md) | Chỉ mục endpoint đã tích hợp (khởi điểm trống) |
| [docs/adr-001-state-boundary.md](docs/adr-001-state-boundary.md) | Quyết định phân tầng state |
| [docs/deployment-guide.md](docs/deployment-guide.md) | Deploy VPS qua GitHub Actions |
| [docs/api/](docs/api/) | Đặc tả contract auth/users + template soạn doc API |
