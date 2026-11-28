# Routing Guide

TanStack Start / TanStack Router file routes. Route inventory thật: `docs/source-inventory.md` §2 (không suy từ `src/config/nav/`).

## Tên file → URL

Một file phẳng trong `src/routes/`, dấu `.` = một đoạn URL. URL luôn có `/` cuối.

| File | URL | Vai trò |
|---|---|---|
| `__root.tsx` | — | Root: provider, head, 404 |
| `_app.tsx` | pathless | Layout App Portal: gate phiên + `ProtectedShell` |
| `_app.users.tsx` | `/users/` | Route con của `_app` |
| `_app.users_.$userId.tsx` | `/users/$userId/` | `users_` thoát layout của `_app.users` để chi tiết không lồng trong danh sách |
| `_dev.tsx`, `_landing.tsx` | pathless | Layout Dev Portal / trang công khai |
| `auth.login.tsx` | `/auth/login/` | Route độc lập |
| `api.proxy.$.ts`, `robots[.]txt.ts` | server route | Handler server, không có component |
| `-components/` | — | Tiền tố `-` = thư mục không thành route |

## Route mới

```tsx
export const Route = createFileRoute("/_app/orders")({
  validateSearch: (search) => validateOrdersSearch(search), // cùng parser với screen
  search: { middlewares: [stripSearchParams(ORDERS_SEARCH_DEFAULTS)] },
  loaderDeps: ({ search }) => ({ ...search }),
  head: () => createPageHead({ title: m["orders.title"]({}, { locale: DEFAULT_LOCALE }) }),
  loader: ({ context, deps }) => context.queryClient.prefetchQuery(ordersListQueryOptions(deps)),
  component: OrdersListScreen,
})
```

Mẫu đầy đủ: `src/routes/_app.users.tsx`. Route chỉ giữ search/head/loader rồi render **screen** ở `src/features/<area>/screens/`.

## Gate và layout

- `beforeLoad` của layout (`resolvePortalGate`) quyết phiên + portal; route con đọc `useAuthSession()`. Gate chỉ là UX — quyền dữ liệu nằm ở server function và BE.
- Header cache: layout cá nhân trả `Cache-Control: private, no-store`.
- Lỗi render trong portal: `errorComponent` của layout (`_app.tsx`), shell vẫn còn.

## Điều hướng

```tsx
import { AppLink } from "@/components/navigation/app-link"
import { useRouter } from "@/lib/navigation"

<AppLink href={APP_ROUTES.users}>…</AppLink>   // giữ trailing slash
const router = useRouter(); router.push(APP_ROUTES.users)
```

Đường dẫn khai ở `src/config/routes.ts` (`APP_ROUTES`, `routeWithQuery`). Chuyển hướng phía server: `throw redirectToPath(path)` trong `beforeLoad`.

## Search param

Filter / phân trang sống trên URL: `useSearchStates(parsers)` (`src/lib/url-state/`), route và screen **dùng chung parser + default** để prefetch trúng đúng cache entry.

## Server code

`createServerFn` (vd `src/features/auth/server/auth-functions.ts`) và file `*.server.ts`. Không có Server Component, không dùng `"use client"`. Đọc README của `@tanstack/react-start` đã cài trước khi viết code server.
