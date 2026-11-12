---
adr_id: ADR-001
title: State Boundary — phân tầng state của ứng dụng
status: accepted
last_updated: 2026-10-22
---

# ADR-001: State Boundary

**Status:** Accepted | **Cập nhật:** 2026-10-22

## 1. Bối cảnh

- App chạy TanStack Start: SSR mọi route, dữ liệu server qua route loader và
  server function; server data cần cache, dedupe và invalidate có kỷ luật.
  QueryClient do router sở hữu (`src/router.tsx`): mỗi request một instance
  trên server, một instance mỗi tab trên trình duyệt.
- Codebase đã hình thành các tầng state thực tế (TanStack Query, Zustand, React
  Context, local state), nhưng nếu không chốt boundary dễ sinh tầng state thứ 5
  hoặc đặt state sai tầng.

## 2. Quyết định

| Tầng | Công nghệ | Vị trí | Ví dụ trong template |
| --- | --- | --- | --- |
| Server data | TanStack Query | `src/lib/query/` (query client dùng chung), `src/features/*/hooks/` | `use-users-query.ts`, `authKeys` của auth |
| Global UI state | Zustand singleton | `src/store/` | `appearance-store.ts`, `modal-flags.ts` (helper dùng chung) |
| Module-scoped state | Zustand singleton + hook selector `useXxxContext` | `src/features/*/stores/` | `src/features/app/users/stores/users-store.ts` |
| Tree-scoped provider | React Context | `src/features/auth/providers/` (`AuthSessionProvider`) | auth session (locale nay là store ngoài của Paraglide, đọc qua `useLocale`) |
| Local state | `useState` / `useReducer` | trong component | form draft, tab đang mở |

> `src/context/` **không tồn tại** trong codebase và không dùng. Provider
> tree-scoped mới đặt cạnh domain của nó (như i18n và auth hiện tại).

### Quy tắc bắt buộc

1. **Server data chỉ qua TanStack Query.** Không fetch server data vào Zustand
   hay Context; mutation + optimistic update cũng nằm ở Query. Query client,
   `CACHE_DURATIONS` và cấu hình retry dùng chung từ `src/lib/query/query-client.ts`.
2. **Zustand cho global/module UI state; Context chỉ cho tree-scoped provider.**
   Cùng một domain có cả `XContext` và `XStore` → xoá Context, giữ Store.
3. **Module state mới dùng Zustand singleton** với hook selector dạng
   `useXxxContext` (mẫu: `useUsersContext`); không tạo React Context
   module-scoped mới.
4. **Local state là mặc định** cho mọi thứ không cần chia sẻ.
5. **Đổi nguồn dữ liệu không đổi boundary.** Cutover mock → API làm ở service
   barrel `src/features/*/services/index.ts`; hook phía trên không đụng.
6. **Đăng xuất dọn cache.** Đăng xuất gọi `queryClient.clear()` để đổi tài khoản
   trên cùng trình duyệt không đọc trúng cache của phiên cũ.

## 3. Hệ quả

- Query key đặt theo cấu trúc `xxxKeys` (mẫu: `user-keys.ts` — `root` / `lists` /
  `listParams` / `infinite`) để invalidate đúng phạm vi.
- Cache tier chọn từ `CACHE_DURATIONS` (`LOOKUP` / `USER_DATA` / `DASHBOARD`)
  thay vì hardcode staleTime/gcTime lẻ.
- Thêm tầng state mới (vd RTC cache, IndexedDB) phải có ADR riêng.
- Template không có khái niệm scope dữ liệu theo đơn vị. Dự án phái sinh cần
  scope (theo đơn vị/chi nhánh/khu vực) thì bổ sung quy tắc qualify query key
  bằng ADR mới, không đắp vào đây.

## 4. Tham chiếu

- `src/lib/query/query-client.ts` — query client + `CACHE_DURATIONS` + retry.
- `src/store/` — Zustand singleton cấp app.
- `src/features/app/users/` — ví dụ đầy đủ: hooks + `user-keys.ts` + service
  barrel + `users-store.ts`.
- `docs/system-architecture.md` — luồng request theo boundary này.
