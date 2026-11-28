# Source inventory

> Danh mục nguồn: route → screen → họ màn, overlay, quyết định giữ / xoá có bằng chứng. Nguồn đúng cho "route này có thật chưa" — không suy từ `src/config/nav/`.
> Cập nhật: 2026-11-28 · Đối chiếu code tới commit `5b6c17e`

## 1. Baseline

- Router: TanStack Router file routes trong `src/routes/` (sinh `src/routeTree.gen.ts`); URL luôn có `/` cuối (308 từ bản không `/`, `src/start.ts`).
- Layout pathless: `_landing` (công khai), `_app` (App Portal, mọi vai trò đã đăng nhập), `_dev` (Dev Portal, Admin).

## 2. Route → screen

| URL | Route file | Screen | Họ màn | Hồ sơ |
|---|---|---|---|---|
| `/` | `src/routes/_landing.index.tsx` | `HomeScreen` (`src/features/landing/screens/home-screen.tsx`) | landing | [landing-pages](screens/landing-pages.md) |
| `/auth/login/` | `src/routes/auth.login.tsx` | `LoginScreen` (`src/features/auth/screens/login-screen.tsx`) | auth | [login](screens/login.md) |
| `/dashboard/` | `src/routes/_app.dashboard.tsx` | `DashboardScreen` (`src/features/app/dashboard/screens/dashboard-screen.tsx`) | dashboard | [dashboard](screens/dashboard.md) |
| `/users/` | `src/routes/_app.users.tsx` | `UsersListScreen` (`src/features/app/users/screens/users-list-screen.tsx`) | list bảng | [users-list](screens/users-list.md) |
| `/monitoring/` | `src/routes/_dev.monitoring.tsx` | `MonitoringScreen` (`src/routes/-components/dev/monitoring-screen.tsx`) | dev | [dev-portal](screens/dev-portal.md) |
| `/feature-flags/` | `src/routes/_dev.feature-flags.tsx` | JSX trong route + `RolesAccessTable` | dev | [dev-portal](screens/dev-portal.md) |
| `/ui-kit/*/` | `src/routes/_dev.ui-kit.*.tsx` | Showcase (`src/routes/-components/dev/`) | dev | [dev-portal](screens/dev-portal.md) |
| `/robots.txt`, `/sitemap.xml` | `src/routes/robots[.]txt.ts`, `src/routes/sitemap[.]xml.ts` | Server route SEO | — | — |
| `/api/proxy/*` | `src/routes/api.proxy.$.ts` | Proxy cho module chưa có server function | — | — |
| `/app/*`, `/dev/*`, 404 | `src/routes/app.$.tsx`, `src/routes/dev.$.tsx`, `src/routes/$.tsx` | Redirect tương thích / không tìm thấy | — | — |

## 3. Overlay

- Sheet / dialog mount trong screen sở hữu (vd `UserCreateSheet` trong `UsersListScreen`); chưa có host overlay global.

## 4. Giữ lại — có lý do

| Thứ | Lý do |
|---|---|
| `src/routes/app.$.tsx`, `src/routes/dev.$.tsx` | Bookmark đường dẫn cũ vẫn mở được |
| `docs/nextjs-to-tanstack-migration/` | Lịch sử chuyển stack; dự án mới có thể xoá khi `/an-blueprint init` |

## 5. Điều chưa xác minh

Không có.
