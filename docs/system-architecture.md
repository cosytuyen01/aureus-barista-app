---
report_type: system-architecture
status: current
last_updated: 2026-11-01
---

# System Architecture

**Status:** current | **Cập nhật:** 2026-11-01

**Links:** [Codebase Summary](./codebase-summary.md) · [Code Standards](./code-standards.md) · [Design Guidelines](./design-guidelines.md) · [ADR-001](./adr-001-state-boundary.md) · [Deployment](./deployment/README.md) · [API Index](./api-reference-index.md)

---

## 1. Tổng quan

Một codebase **TanStack Start** (TanStack Router file-based, SSR mọi route, Vite 8
+ Nitro Node server) + React 19 + TypeScript strict, chạy trên **một origin**, ba
bề mặt route (URL có `/` cuối):

- **Landing công khai** `/` — trang giới thiệu tối giản (`src/routes/_landing*.tsx`).
- **App Portal** — `/dashboard/`, `/users/`: mọi vai trò hợp lệ vào được, shell
  sau đăng nhập (sidebar + header + mobile bottom nav).
- **Dev Portal** — `/monitoring/`, `/feature-flags/`, `/ui-kit/*/`: chỉ `Admin`
  (kiểm bằng `hasPortalAccess(roles, "dev")`).

Code phía server chạy qua **server function** (`createServerFn`): auth
(`src/features/auth/server/auth-functions.ts`) và module đã chuyển (`users`) gọi
thẳng `API_PROXY_TARGET` bằng token trong cookie httpOnly. Module chưa chuyển gọi
qua server route `/api/proxy/$`. Chưa có backend vẫn chạy được: auth và dữ liệu
module do mock service cung cấp theo cờ env (mặc định `true`).

## 2. Sơ đồ tổng thể

```mermaid
flowchart LR
  Browser((Browser))
  subgraph Start["TanStack Start — src/routes/ + src/start.ts"]
    MW["Request middleware: 308 thêm '/', CSRF cho server function"]
    Landing["_landing — /"]
    Login["auth.login — /auth/login/"]
    AppPortal["_app (beforeLoad gate) — /dashboard/, /users/"]
    DevPortal["_dev (beforeLoad gate, Admin) — /monitoring/, /feature-flags/, /ui-kit/*/"]
    ProxyRoute["api.proxy.$ — /api/proxy/*"]
    ServerFns["Server functions — /_serverFn/*"]
  end
  subgraph Modules["src/features/"]
    AuthMod[auth]
    UsersMod[app/users]
    DashMod[app/dashboard]
    LandingMod[landing]
  end
  subgraph Lib["src/lib/"]
    API["api/ (axios, backend-client.server, ApiRequestError)"]
    Query["query/ (QueryClient factories)"]
    I18n["i18n/ (Paraglide messages + locale)"]
    AuthLib["auth/ (claims + redirect + public routes)"]
  end
  Mock["Mock services — token mock ký bằng JWT_SECRET"]
  Target["API_PROXY_TARGET (khi có backend)"]

  Browser --> MW
  MW --> Landing
  MW --> Login
  MW --> AppPortal
  MW --> DevPortal
  AppPortal --> UsersMod
  AppPortal --> DashMod
  Login --> AuthMod
  AuthMod --> ServerFns
  UsersMod --> ServerFns
  UsersMod --> Mock
  DashMod --> API
  API --> ProxyRoute
  ServerFns --> Target
  ProxyRoute --> Target
  UsersMod --> Query
  AuthMod --> I18n
```

## 3. Thành phần chính

| Thành phần | Trách nhiệm | Vị trí |
| --- | --- | --- |
| Router | `getRouter()`: QueryClient (server: mỗi request một instance; trình duyệt: singleton), `trailingSlash: "always"`, error/not-found mặc định | `src/router.tsx` |
| Request middleware | 308 cho page path thiếu `/` cuối; CSRF (`createCsrfMiddleware`) cho mọi server function | `src/start.ts` |
| Root document | `<head>` (meta, theme-color, font, theme init script), provider gốc | `src/routes/__root.tsx`, `src/providers/root-providers.tsx` |
| Cổng portal | `beforeLoad` đọc phiên trên server (`getPortalStateFn`, cache 30 s theo `authKeys.session`); `Cache-Control: private, no-store` | `src/routes/_app.tsx`, `src/routes/_dev.tsx`, `src/features/auth/lib/portal-gate.ts` |
| Auth server functions | login / logout / logout-all / me / refresh / session — set/xoá cookie `app_*` httpOnly | `src/features/auth/server/auth-functions.ts`, `auth-cookie-store.server.ts` |
| Backend client | `callBackend()` cho server function: bearer từ cookie, `API_PROXY_TARGET`, dev secret cho `/dev/*`, 405 method-override | `src/lib/api/backend-client.server.ts` |
| Proxy dữ liệu | Server route chuyển tiếp module chưa có server function tới `API_PROXY_TARGET` | `src/routes/api.proxy.$.ts` |
| Service layer | Contract `IXxxService` + barrel `services/index.ts` chọn mock/API | `src/features/*/services/` |
| Query layer | `CACHE_DURATIONS` + retry theo kind lỗi; route loader prefetch (`/users/`) | `src/lib/query/`, `src/features/*/hooks/` |
| Store layer | Zustand: appearance, modal-flags, store module | `src/store/`, `src/features/*/stores/` |
| i18n | Paraglide messages vi/en + locale cookie + parity test | `src/lib/i18n/`, `messages/` |
| Theme / appearance | Provider in-repo (key `theme`, `system` mặc định, script init trước paint) + oklch tokens | `src/components/theme-provider.tsx`, `src/styles/globals.css`, `src/config/appearance.ts` |
| SEO | `createPageHead()` cho `head` từng route; robots/sitemap là server route | `src/lib/seo/page-head.ts`, `src/routes/robots[.]txt.ts`, `src/routes/sitemap[.]xml.ts` |

## 4. Auth flow

Chuỗi cookie phiên: `app_accessToken` (path `/`), `app_authState` (path `/`, đọc
được từ client), `app_refreshToken` và `app_sessionId` (path hẹp `/_serverFn` —
chỉ gửi tới server function) — đặt tại `src/features/auth/constants.ts`. Bản sao
còn sót ở path cũ `/api/auth` được xoá khi đăng nhập/đăng xuất.

### 4.1. Đăng nhập

```mermaid
sequenceDiagram
  participant U as User
  participant Page as /auth/login/
  participant Form as LoginForm (RHF + Zod)
  participant Fn as loginFn (server function)
  participant Mock as Mock users
  participant BE as API_PROXY_TARGET

  U->>Page: navigate
  Page->>Page: beforeLoad — đã đăng nhập thì redirect về portal
  U->>Form: identifier + password
  Form->>Fn: POST /_serverFn/… (CSRF middleware kiểm Origin)
  alt APP_AUTH_USE_MOCK = true
    Fn->>Mock: findMockUser(identifier)
    Mock-->>Fn: user khớp
    Fn->>Fn: ký token bằng JWT_SECRET
  else APP_AUTH_USE_MOCK = false
    Fn->>BE: POST /auth/login
    BE-->>Fn: tokens
  end
  Fn->>Fn: set cookie httpOnly app_*
  Fn-->>Form: envelope { success, data | errors, status }
  Form->>Page: router.refresh() + điều hướng `redirect` đã kiểm hoặc /dashboard/
```

### 4.2. Cổng phiên

- **Một lớp, chạy trên server ở lần tải đầu và trên client khi điều hướng**:
  `beforeLoad` của `_app` / `_dev` gọi `resolvePortalGate()`.
  - Không có phiên, không có `app_authState` → redirect
    `/auth/login/?redirect=<path>`; `redirect` được `validateSearch` của
    `/auth/login` lọc bằng `src/lib/auth/login-redirect.ts` (chống open-redirect).
  - Access token hết hạn nhưng `app_authState` còn → render `SessionRestorer` để
    đổi token rồi `router.refresh()`.
  - `_dev` thêm `hasPortalAccess(roles, "dev")` — sai thì về `/dashboard/`.
- URL lạ: chưa đăng nhập → về login; đã đăng nhập → 404 (`src/routes/$.tsx`).
- Cổng chỉ quyết định điều hướng và dựng shell. Quyền dữ liệu nằm ở từng server
  function (đọc token của chính người gọi) và ở backend.

### 4.3. Refresh + đăng xuất

- Access token hết hạn: client gọi `refreshFn` (gộp single-flight trong tab, thử
  lại một lần khi 409 do tab khác vừa xoay token); scheduler chủ động ở
  `src/features/auth/lib/auth-refresh-scheduler.ts`. Server function dữ liệu trả
  401 thì `src/lib/api/server-fn-call.ts` refresh rồi gọi lại, như interceptor
  axios.
- `logoutFn` gửi kèm `app_sessionId` để thu hồi đúng phiên; `logoutAllFn` thu hồi
  mọi phiên của tài khoản. Cookie luôn bị xoá kể cả khi backend lỗi.

## 5. Dữ liệu: server function và proxy

- **Module đã chuyển** (`users`): service API gọi server function
  (`src/features/app/users/server/user-functions.ts`) → `callBackend()` →
  `API_PROXY_TARGET`. Input kiểm bằng zod; path backend không nhận URL tuyệt đối
  hay `..`; thiếu phiên trả 401.
- **Module chưa chuyển**: axios client gọi path trần (ví dụ `/zones/tree`), tự
  prefix `VITE_API_BASE_URL` (mặc định `/api/proxy`) → server route
  `src/routes/api.proxy.$.ts` đính bearer từ cookie, `X-Dev-Secret` cho `/dev/*`
  (secret chỉ ở server), giữ fallback method-override khi IIS trả 405.
- Khi mock, service barrel trả mock service nên không đi qua server function hay
  proxy; route loader vẫn prefetch từ mock lúc SSR.

## 6. Luồng dữ liệu một module (khuôn `users`)

1. Route `src/routes/_app.users.tsx`: `head` lấy tiêu đề từ từ điển; `loader`
   prefetch trang 1 bằng `usersListQueryOptions(...)` (chỉ khi vai trò được xem).
2. Screen (`screens/users-list-screen.tsx`) gọi hook
   (`hooks/use-users-query.ts`) — cùng query key nên đọc ngay dữ liệu đã dehydrate.
3. Hook dùng query key từ `hooks/user-keys.ts`, gọi qua barrel
   `services/index.ts` — barrel chọn mock hay API theo `APP_USE_MOCK`.
4. API adapter (`services/user-service.ts`) gọi `listUsersFn`/`createUserFn` qua
   `callServerFn()`; lỗi đổi về `ApiRequestError` cùng `kind` như đường axios.
5. State mở/đóng sheet đặt ở `stores/users-store.ts` (Zustand module, helper
   `modal-flags`); nhãn hiển thị lấy qua `m["key"]()`.

Chi tiết boundary: `docs/adr-001-state-boundary.md`.

## 7. i18n

- Paraglide JS: nguồn chuỗi là `messages/{vi,en}.json` (key dạng đường dẫn,
  vd `auth.session.loggingOut`), cấu hình `project.inlang/settings.json`; Vite
  plugin biên dịch ra `src/paraglide/` (gitignored, `pnpm i18n:compile` chạy
  trước typecheck/test).
- Locale không nằm trên URL: cookie `PARAGLIDE_LOCALE` trước, rồi base `vi`.
  `paraglideMiddleware` trong `src/server.ts` đặt locale theo request nên SSR và
  client cùng locale. `switchLocale` ghi cookie và render lại tại chỗ (cây
  `RootProviders` key theo locale), không reload trang.
- Component gọi `m["key"]()` từ `@/lib/i18n`; key ghép lúc chạy dùng
  `lookupMessage`. Route `head` giữ locale base (`{ locale: DEFAULT_LOCALE }`).
- Thêm copy: cập nhật cả vi + en cùng change; `pnpm test` có parity test
  (`src/lib/i18n/messages-parity.test.ts`: cùng key, cùng placeholder).
- Nhãn bảng (`src/lib/table/localization/`) được cầu nối với i18n qua
  `src/providers/table-localization-bridge.tsx`.

## 8. Yêu cầu phi chức năng

| Yêu cầu | Target | Ghi chú |
| --- | --- | --- |
| Type safety | TS strict; `pnpm typecheck` sạch trước commit | CI `pr-check.yml` chạy lại trên PR |
| Bảo mật phiên | Cookie httpOnly + refresh rotation + path hẹp cho refresh; token không nằm ở client JS | `src/features/auth/` |
| CSRF | Server function chỉ nhận request same-origin | `src/start.ts` |
| Server-only code | `*.server.ts` bị import protection chặn khỏi bundle client | `src/config/env.server.ts`, `src/lib/api/backend-client.server.ts` |
| Anti open-redirect | `redirect` lọc ở `validateSearch` trước khi dùng | `src/routes/auth.login.tsx`, `src/lib/auth/login-redirect.ts` |
| Cache trang riêng tư | `Cache-Control: private, no-store` cho portal | `src/routes/_app.tsx`, `src/routes/_dev.tsx` |
| Lỗi có loại | `ApiErrorKind` — UI không rẽ nhánh theo message | `src/lib/api/handle-api.ts` |
| Monitoring hook | Mọi lỗi query/mutation đi qua `reportError` | `src/lib/monitoring/report-error.ts` |
| i18n parity | Fail-fast khi vi/en lệch key hoặc placeholder | `src/lib/i18n/messages-parity.test.ts` |
| Error boundary | `errorComponent` của `_app` (giữ shell), `defaultErrorComponent` của router | Ưu tiên retry hơn reset |
| Kiểm thử | Vitest + Playwright contract (`tests/contract/`) chạy trên production build trong CI | `.github/workflows/pr-check.yml` |
| Deploy | GitHub Actions → VPS (PM2 + Nginx) qua `scripts/deploy.sh`; `APP_NAME` bắt buộc | `docs/deployment/README.md` |

## 9. Dependencies chính

Từ `package.json` (phiên bản chính xác nằm tại file):

| Nhóm | Package |
| --- | --- |
| Framework | `@tanstack/react-start` 1, `@tanstack/react-router` 1, `@tanstack/react-router-ssr-query`, `react` 19, `react-dom` 19, `typescript` 5 |
| Build | `vite` 8, `@vitejs/plugin-react` 5, `nitro` 3, `@tailwindcss/vite` 4, `vite-plugin-svgr` |
| Server state + bảng | `@tanstack/react-query` 5, `@tanstack/react-table` 8, `@tanstack/react-virtual` 3 |
| Store | `zustand` 5 |
| Form + validation | `react-hook-form` 7, `zod` 4, `@hookform/resolvers` 5 |
| HTTP + JWT | `axios`, `jose` |
| URL state | Search params của TanStack Router; parser + mã hoá giữ format cũ (`src/lib/url-state/search-schemas.ts`, `use-search-state.ts`) |
| Styling | `tailwindcss` 4, `tailwind-merge`, `clsx`, `class-variance-authority`, Fontsource (Inter, Geist Mono) |
| Primitives + icons | `@base-ui/react` (qua wrapper `src/components/ui/`, style shadcn `base-mira`), `lucide-react`, `@hugeicons/react` |
| Charts | `recharts` 3 |
| Tiện ích | `sonner`, `motion`, `vaul`, `cmdk`, `exceljs`, `@dnd-kit/*`, `dayjs` |
| Test | `vitest`, `@playwright/test` |
| Lint/format | `eslint` 9 + `typescript-eslint`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`; `prettier` 3 + tailwind plugin |

## 10. Trade-offs

| Quyết định | Lý do |
| --- | --- |
| Service barrel chọn mock/API theo cờ env | Cutover từng module không sửa UI/hook |
| Auth + dữ liệu bằng server function; proxy giữ cho module chưa chuyển | Token httpOnly không lộ ở client JS; chuyển từng module, không viết lại một lần |
| Cookie httpOnly, không localStorage cho token | Chống XSS token theft; rotation chống replay |
| Refresh cookie path `/_serverFn` | Trình duyệt không gửi refresh token tới trang hay proxy; đổi `serverFns.base` thì đổi hằng số theo |
| Một origin, bỏ subdomain `app.`/`dev.` | Không deployment nào dùng subdomain; cookie host-only đơn giản hơn |
| Prefetch bằng `prefetchQuery` (không `ensureQueryData`) | Lỗi prefetch không thay màn lỗi của screen |
| TanStack Query = server state, Zustand = UI state | Boundary theo ADR-001 |
| Mock mặc định `true` | Clone là chạy, demo phân quyền ngay không cần backend |

## 11. Open items

- [ ] Dài hạn: giữ cả `data-grid` (lưới ô) và `data-table` (list admin) hay hợp nhất — chưa quyết.
- [ ] Cắm monitoring thật vào `reportError` (hiện là hook chờ sẵn).
- [ ] Chưa có rate limit cho server function đăng nhập (không đổi so với bản Next).
- [ ] Form đăng nhập chưa có `method="post"`: submit trước khi hydrate sẽ gửi GET kèm mật khẩu trên URL.
