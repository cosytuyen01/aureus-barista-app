---
report_type: system-architecture
status: current
last_updated: 2026-10-22
---

# System Architecture

**Status:** current | **Cập nhật:** 2026-10-22

**Links:** [Codebase Summary](./codebase-summary.md) · [Code Standards](./code-standards.md) · [Design Guidelines](./design-guidelines.md) · [ADR-001](./adr-001-state-boundary.md) · [Deployment](./deployment-guide.md) · [API Index](./api-reference-index.md)

---

## 1. Tổng quan

Một codebase Next.js 16 (App Router) + React 19 + TypeScript strict, ba bề mặt
route:

- **Landing công khai** `/` — trang giới thiệu tối giản (`src/app/(landing)/`).
- **App Portal** — `/dashboard`, `/users`: mọi vai trò hợp lệ vào được, shell
  sau đăng nhập (sidebar + header + mobile bottom nav).
- **Dev Portal** — `/monitoring`, `/feature-flags`, `/ui-kit/*`: chỉ `Admin`
  (kiểm bằng `hasPortalAccess(roles, "dev")`).

FE giao tiếp với backend qua **BFF**: `/api/auth/*` lo phiên đăng nhập,
`/api/proxy/[...path]` chuyển tiếp gọi dữ liệu tới `API_PROXY_TARGET`. Chưa có
backend vẫn chạy được: auth và dữ liệu module do mock service cung cấp theo cờ
env (mặc định `true`).

## 2. Sơ đồ tổng thể

```mermaid
flowchart LR
  Browser((Browser))
  subgraph Edge["Cổng Edge — src/proxy.ts"]
    Gate["Chặn route chưa đăng nhập + phân portal"]
  end
  subgraph AppRouter["Next.js App Router — src/app/"]
    Landing["(landing)/ — /"]
    PublicAuth["(public)/auth/login"]
    AppPortal["app/ — /dashboard, /users"]
    DevPortal["dev/ — /monitoring, /feature-flags, /ui-kit/*"]
    BFFAuth["api/auth/*"]
    BFFProxy["api/proxy/[...path]"]
  end
  subgraph Modules["src/modules/"]
    AuthMod[auth]
    UsersMod[app/users]
    DashMod[app/dashboard]
    LandingMod[landing]
  end
  subgraph Lib["src/lib/"]
    API["api/ (axios + ApiRequestError)"]
    Query["query/ (TanStack Query client)"]
    I18n["i18n/ (LocaleProvider + từ điển)"]
    AuthLib["auth/ (claims + redirect + public routes)"]
  end
  Mock["Mock services — token mock ký bằng JWT_SECRET"]
  Target["API_PROXY_TARGET (khi có backend)"]

  Browser --> Gate
  Gate --> Landing
  Gate --> PublicAuth
  Gate --> AppPortal
  Gate --> DevPortal
  AppPortal --> UsersMod
  AppPortal --> DashMod
  PublicAuth --> AuthMod
  AuthMod --> BFFAuth
  UsersMod --> API
  DashMod --> API
  API --> Mock
  API --> BFFProxy
  BFFProxy --> Target
  UsersMod --> Query
  DashMod --> Query
  AuthMod --> I18n
```

Cổng `src/proxy.ts` là convention middleware của Next.js 16 (thay cho
`middleware.ts`).

## 3. Thành phần chính

| Thành phần | Trách nhiệm | Vị trí |
| --- | --- | --- |
| Cổng Edge | Chặn route chưa đăng nhập → redirect `/auth/login`; dev portal chỉ `Admin`; phân portal theo vai trò | `src/proxy.ts` |
| Route groups | Landing / public / app / dev + BFF | `src/app/` |
| BFF auth | login / logout / logout-all / me / refresh — set/xoá cookie `app_*` httpOnly | `src/app/api/auth/` |
| BFF proxy | Chuyển tiếp gọi dữ liệu tới `API_PROXY_TARGET`, đính bearer từ cookie | `src/app/api/proxy/[...path]/route.ts` |
| Auth session | `getServerSession` cho layout server; `SessionRestorer` khi token hết hạn nhưng phiên còn | `src/modules/auth/server/auth-session.ts` + `src/modules/auth/components/session-restorer.tsx` |
| Service layer | Contract `IXxxService` + barrel `services/index.ts` chọn mock/API | `src/modules/*/services/` |
| Query layer | Query client dùng chung + `CACHE_DURATIONS` + retry theo kind lỗi | `src/lib/query/` |
| Store layer | Zustand: appearance, modal-flags, store module | `src/store/`, `src/modules/*/stores/` |
| i18n | LocaleProvider + từ điển vi/en + parity script | `src/lib/i18n/` |
| Admin tokens | Token class cho list admin (grid/page/typography) | `src/lib/configs/admin-*.ts` |
| Theme / appearance | oklch tokens + data-attribute (kiểu sidebar, brand) | `src/app/globals.css` + `src/config/appearance.ts` |

## 4. Auth flow

Chuỗi cookie phiên: `app_accessToken`, `app_refreshToken` (path hẹp `/api/auth`),
`app_authState`, `app_sessionId` — đặt tại `src/modules/auth/constants.ts`.

### 4.1. Đăng nhập

```mermaid
sequenceDiagram
  participant U as User
  participant Page as /auth/login
  participant Form as LoginForm (RHF + Zod)
  participant BFF as POST /api/auth/login
  participant Mock as Mock users
  participant BE as API_PROXY_TARGET

  U->>Page: navigate
  Page->>Form: render
  U->>Form: identifier + password
  Form->>BFF: POST /api/auth/login
  alt APP_AUTH_USE_MOCK = true
    BFF->>Mock: findMockUser(identifier)
    Mock-->>BFF: user khớp
    BFF->>BFF: ký token bằng JWT_SECRET
  else APP_AUTH_USE_MOCK = false
    BFF->>BE: forward request
    BE-->>BFF: tokens + user
  end
  BFF->>BFF: set cookie httpOnly app_*
  BFF-->>U: redirect về /dashboard
```

### 4.2. Hai lớp cổng phiên

- **Lớp 1 — `src/proxy.ts`**: mọi request đi qua cổng; route công khai liệt kê
  trong `src/lib/auth/public-routes.ts` (`/` và `/auth/login`); còn lại phải có
  phiên — thiếu thì redirect `/auth/login?redirect=…`, chống open-redirect bằng
  `src/lib/auth/login-redirect.ts`.
- **Lớp 2 — layout server**: `src/app/app/layout.tsx` gọi `getServerSession()`;
  token hết hạn nhưng `app_authState` còn → render `SessionRestorer` để đổi token
  rồi render lại; không có phiên → redirect login; `hasPortalAccess(roles, "app")`
  sai → redirect login. `src/app/dev/layout.tsx` kiểm thêm
  `hasPortalAccess(roles, "dev")` — sai thì về `/dashboard`.

### 4.3. Refresh + đăng xuất

- Access token hết hạn: client đổi token qua `POST /api/auth/refresh`, có
  scheduler chủ động (`src/modules/auth/lib/auth-refresh-scheduler.ts`);
  refresh token nằm trong cookie httpOnly path hẹp `/api/auth` nên chỉ route
  auth đọc được.
- Đăng xuất gọi route logout, gửi kèm `app_sessionId` để thu hồi đúng phiên;
  logout-all thu hồi mọi phiên của tài khoản.

## 5. Proxy dữ liệu (BFF proxy)

- Trình duyệt gọi `NEXT_PUBLIC_API_BASE_URL` (mặc định `/api/proxy`); route
  catch-all `src/app/api/proxy/[...path]/route.ts` forward tới
  `API_PROXY_TARGET`, đính bearer từ cookie phiên và (tuỳ chọn) dev secret.
- Service FE gọi **path trần** (ví dụ `/users`) — axios client tự prefix
  `/api/proxy`. Khi mock, service barrel trả mock service nên không đi qua proxy.
- Mục đích: token không nằm ở client JS; một chỗ kiểm phiên trước khi forward;
  hỗ trợ dev secret cho gọi dev-only (`APP_DEV_SECRET`).

## 6. Luồng dữ liệu một module (khuôn `users`)

1. Screen (`screens/users-list-screen.tsx`) gọi hook
   (`hooks/use-users-query.ts`).
2. Hook dùng query key từ `hooks/user-keys.ts`, gọi qua barrel
   `services/index.ts` — barrel chọn mock hay API theo `APP_USE_MOCK`.
3. API adapter (`services/user-service.ts`) gọi path trần qua axios client →
   `/api/proxy/[...path]` → `API_PROXY_TARGET`.
4. State mở/đóng sheet đặt ở `stores/users-store.ts` (Zustand module, helper
   `modal-flags`); nhãn hiển thị lấy qua `useT()`.

Chi tiết boundary: `docs/adr-001-state-boundary.md`.

## 7. i18n

- Locale theo cookie `NEXT_LOCALE`, mặc định `vi`; từ điển tại
  `src/lib/i18n/dictionaries/{vi,en}/`.
- Compose từ điển lúc build (`compose-dictionary.ts`); server component lấy từ
  điển qua `getDictionary` (`server.ts`); client qua `useT()`.
- Thêm copy: cập nhật cả vi + en cùng change; kiểm parity:
  `node src/lib/i18n/verify-dictionary-parity.mjs`.
- Nhãn bảng (`src/lib/table/localization/`) được cầu nối với i18n qua
  `src/app/providers/table-localization-bridge.tsx`.

## 8. Yêu cầu phi chức năng

| Yêu cầu | Target | Ghi chú |
| --- | --- | --- |
| Type safety | TS strict; `pnpm typecheck` sạch trước commit | CI `pr-check.yml` chạy lại trên PR |
| Bảo mật phiên | Cookie httpOnly + refresh rotation + path hẹp cho refresh; token không nằm ở client JS | `src/modules/auth/` |
| Anti open-redirect | `redirect` param kiểm trước khi dùng | `src/lib/auth/login-redirect.ts` |
| Lỗi có loại | `ApiErrorKind` — UI không rẽ nhánh theo message | `src/lib/api/handle-api.ts` |
| Monitoring hook | Mọi lỗi query/mutation đi qua `reportError` | `src/lib/monitoring/report-error.ts` |
| i18n parity | Fail-fast khi vi/en lệch key | `verify-dictionary-parity.mjs` |
| Error boundary | `src/app/app/error.tsx` (giữ shell), `src/app/global-error.tsx` | Ưu tiên retry hơn reset |
| Deploy | GitHub Actions → VPS (PM2 + Nginx) qua `scripts/deploy.sh`; `APP_NAME` bắt buộc | `docs/deployment-guide.md` |

## 9. Dependencies chính

Từ `package.json` (phiên bản chính xác nằm tại file):

| Nhóm | Package |
| --- | --- |
| Framework | `next` 16, `react` 19, `react-dom` 19, `typescript` 5 |
| Server state + bảng | `@tanstack/react-query` 5, `@tanstack/react-table` 8, `@tanstack/react-virtual` 3 |
| Store | `zustand` 5 |
| Form + validation | `react-hook-form` 7, `zod` 4, `@hookform/resolvers` 5 |
| HTTP + JWT | `axios`, `jose` |
| URL state | `nuqs` |
| Styling | `tailwindcss` 4, `tailwind-merge`, `clsx`, `class-variance-authority` |
| Primitives + icons | `radix-ui`, `lucide-react`, `@hugeicons/react` |
| Charts | `recharts` 3 |
| Tiện ích | `next-themes`, `sonner`, `motion`, `vaul`, `cmdk`, `exceljs`, `@dnd-kit/*`, `dayjs` |
| Lint/format | `eslint` 9 + `eslint-config-next`, `prettier` 3 + tailwind plugin |

## 10. Trade-offs

| Quyết định | Lý do |
| --- | --- |
| Service barrel chọn mock/API theo cờ env | Cutover từng module không sửa UI/hook |
| BFF cho auth + proxy catch-all | Token httpOnly không lộ ở client JS; một chỗ kiểm phiên + forward |
| Cookie httpOnly, không localStorage cho token | Chống XSS token theft; rotation chống replay |
| TanStack Query = server state, Zustand = UI state | Boundary theo ADR-001 |
| `src/proxy.ts` theo convention Next.js 16 | Thay cho `middleware.ts` |
| Mock mặc định `true` | Clone là chạy, demo phân quyền ngay không cần backend |

## 11. Open items

- [ ] Dài hạn: giữ cả `data-grid` (lưới ô) và `data-table` (list admin) hay hợp nhất — chưa quyết.
- [ ] Cắm monitoring thật vào `reportError` (hiện là hook chờ sẵn).
