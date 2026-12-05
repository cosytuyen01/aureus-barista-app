# Màn: Người dùng

> Họ **list bảng** — ⭐ màn chuẩn của template.
>
> Route: `/users/` → `src/routes/_app.users.tsx`
> Screen: `src/features/app/users/screens/users-list-screen.tsx` → `UsersListScreen`
> Cập nhật: 2026-12-05 · Đối chiếu code tới commit `68a39f8` và thay đổi chưa commit

## 1. Màn làm gì

**Mục đích nghiệp vụ:** module mẫu của template — danh sách tài khoản có tìm kiếm, sort, phân trang phía server (desktop) / cuộn vô hạn (mobile) và tạo tài khoản mới. Dự án mới đổi tên / nhân bản module này làm khuôn cho màn list đầu tiên.

**Vai trò và quyền**

| Vai trò | Vào màn | Xem | Tạo | Sửa | Xoá | Duyệt / Từ chối | Kiểm ở đâu |
|---|---|---|---|---|---|---|---|
| Admin | ✅ | ✅ | ✅ (vai trò theo `CREATABLE_ROLES`) | Không có | Không có | Không có | `users-list-screen.tsx:36` |
| User | ❌ `ScreenForbidden` | ❌ | ❌ | — | — | — | `users-list-screen.tsx:77` |

- Gate chỉ là **UX**: BE nhận mọi `roles[]` ở `POST /auth/users`, chặn leo thang quyền phải nằm ở policy BE (`src/config/roles.ts:59`).
- Loader chỉ prefetch cho Admin (`src/routes/_app.users.tsx:53`).

**Phạm vi dữ liệu:** Không chia phạm vi — template trả toàn bộ tập dữ liệu (`CLAUDE.md` → "Dữ liệu không chia theo phạm vi").

**Luồng UI**

| Hành động | Kết quả | Mở gì | API |
|---|---|---|---|
| Tìm / sort / đổi trang | URL đổi (`?keyword=&sortBy=&sortOrder=&pageNumber=`), về trang 1 khi đổi filter | — | `GET /users` |
| Bấm Thêm | Mở sheet tạo | `UserCreateSheet` — mount trong `GlobalOverlays`, mở bằng cờ `modals.CREATE` của `useUsersContext` | — |
| Lưu form tạo | Đóng sheet; danh sách tự tải lại (invalidate `userKeys.root`), **giữ trang đang xem** | — | `POST /auth/users` |
| Xoá lọc (rỗng do tìm kiếm) | Bỏ `keyword` | — | `GET /users` |

## 2. Có gì tái sử dụng được

| Thứ | Loại | Đường dẫn | Export | Phạm vi | Dùng khi | Không dùng khi |
|---|---|---|---|---|---|---|
| Lắp ráp màn list | khuôn | `src/features/app/users/screens/users-list-screen.tsx` | `UsersListScreen` | Riêng màn (khuôn mẫu) | Màn list mới: URL state → list data → desktop / mobile, một cửa `handleFiltersChange` | — |
| URL state | hook | `src/lib/url-state/use-search-state.ts` | `useSearchStates` | Toàn app | Filter/phân trang sống trên URL | State không cần chia sẻ qua link |
| Desktop paginated / mobile infinite | lib | `src/lib/query/list-data.ts` | `useListDataAdapter` | Toàn app | Một màn hai chế độ tải | — |
| Rỗng do lọc | hook | `src/hooks/use-list-empty-state.ts` | `useListEmptyState` | Toàn app | Nút xoá lọc khi rỗng | — |
| Kẹp trang vượt cuối | hook | `src/hooks/use-last-page-guard.ts` | `useLastPageGuard` | Toàn app | Bảng phân trang server | Mobile infinite |
| Bảng | component | `src/components/data-table/data-table.tsx` | `DataTable` | Toàn app | Bảng desktop | — |
| Bảng server | hook | `src/hooks/table/use-server-table.ts` | `useServerTable` | Toàn app | Mọi bảng phân trang + sort phía server | Bảng client-side |
| Kit cột | lib | `src/features/app/users/lib/users-table-settings.ts` | `usersTableKit`, `USERS_TABLE_SETTINGS` | Riêng module (khuôn) | Khai id / size / map sort một chỗ | — |
| Query phân trang | lib | `src/lib/query/paged-query.ts` | `usePagedListQuery`, `usePagedInfiniteQuery` | Toàn app | Endpoint trả envelope `TotalItem` | — |
| Overlay global | layout | `src/layouts/protected/global-overlays.tsx` | `GlobalOverlays` | Toàn app | Sheet mở bằng cờ store | Sheet sống trong một màn duy nhất và không mở từ nơi khác |
| Khung trang | layout | `src/components/layout/app-content-shell.tsx`, `mobile-page-shell.tsx` | `AppContentShell`, `MobilePageShell` | Toàn app | Mọi màn app | — |
| Sheet form | component | `src/components/feedback/form-sheet.tsx` | `FormSheet` | Toàn app | Form tạo / sửa trong sheet | — |
| Lỗi / cấm | component | `src/components/feedback` | `ScreenForbidden`, `ScreenQueryError` | Toàn app | Màn không có quyền / lỗi tải lần đầu | Refetch nền lỗi (giữ danh sách) |
| Chọn mock / API | lib | `src/features/app/users/services/index.ts` | `userServices` | Riêng module (khuôn) | Mỗi module một barrel chọn theo `APP_USE_MOCK` | Gọi thẳng service thật / mock từ hook |
| Store module | store | `src/features/app/users/stores/users-store.ts` | `useUsersContext` | Riêng module (khuôn) | Cờ mở modal của module | Server data |

## 3. Cấu trúc file

```text
routes/_app.users.tsx (validateSearch + loaderDeps + prefetch Admin)
└─ UsersListScreen
   ├─ UsersListDesktop → DataTable (useUsersTable = useServerTable + usersTableKit + useUserColumns)
   └─ UsersListMobile → MobilePageShell + SearchInput + danh sách cuộn vô hạn
layouts/protected/protected-shell.tsx → GlobalOverlays → UserCreateSheet → UserCreateForm
```

## 4. API

| Method | Path | Service | Hook | Ghi chú contract |
|---|---|---|---|---|
| GET | `/users` | `listUsersFn` (`server/user-functions.ts:45`) | `useGetPaginatedUsers` (`usePagedListQuery`), `useUsersInfiniteList` (`usePagedInfiniteQuery`); loader dùng `usersListQueryOptions` | `docs/api/api-users.md` |
| POST | `/auth/users` | `createUserFn` (`server/user-functions.ts:58`) | `useCreateUser` | Roles chỉ lọc ở FE |

## 5. State

- Server (Query): `userKeys` (`hooks/user-keys.ts`) — paginated và infinite **tách nhánh** key vì shape cache khác nhau.
- URL: `usersFilterParsers` (`schemas/users-filter-schema.ts`); route dùng **cùng parser + default** để prefetch đúng entry màn đọc.
- Store (Zustand): `useUsersContext` — `modals.CREATE`.
- Overlay global: `UserCreateSheet` trong `GlobalOverlays` (`MountOnFirstOpen`; đóng khi đổi route qua `CLOSE_ON_NAVIGATE`).

## 6. Bẫy và quyết định đã chốt

- Đổi filter nào cũng về trang 1 qua **một cửa** `handleFiltersChange` (`users-list-screen.tsx:56`); phân trang tự chỉ định `pageNumber`.
- Lỗi chỉ chặn màn khi **chưa có dữ liệu**; refetch nền hỏng thì giữ danh sách.
- Route `validateSearch` và screen phải dùng cùng `usersFilterParsers` — lệch là prefetch trúng entry khác, màn tải lại.
- `InfiniteScroller` hiện nút thử lại khi tải trang kế lỗi, kể cả danh sách chưa đủ dài để cuộn; giữ dữ liệu đã tải và không tự lặp request lỗi.
- Các phần dùng chung được đồng bộ; mock mặc định, role, payload API, query key và loader Users giữ nguyên.
- Mobile đọc infinite list, entry prefetch paginated của route không dùng tới trên mobile (chấp nhận).
- `useGetPaginatedUsers` và `usersListQueryOptions` phải cùng key `userKeys.listParams(params)`: cache giữ envelope thô, `usePagedListQuery` chỉ `select` — đổi key ở một bên là prefetch SSR trượt.
- **Cố ý không có "Cấu hình bảng"** (chủ repo chốt): bảng vẽ theo `USERS_TABLE_SETTINGS` cố định, không prefs. Muốn bật: thay bằng `useKitTableSettings` + `TableSettings` như `docs/design-patterns/reuse-catalog.md` mô tả.
- Sort: `useServerTable` trả `sortBy: ""` khi bỏ sort; `UsersListDesktop` map về `CreatedAt desc` vì URL chỉ nhận `USER_SORT_FIELDS`.
- Tạo xong **không** về trang 1 nữa (sheet đã rời màn); danh sách refetch tại trang hiện tại.
- **Còn lệch quy ước:** so sánh vai trò inline `session.primaryRole === ROLES.Admin` (`users-list-screen.tsx:36`, `_app.users.tsx:53`) — dự án nên đổi sang helper / capability có tên khi thêm quyền.

## 7. Còn thiếu / chờ BE

- Chưa có sửa / xoá / chi tiết người dùng (template chỉ minh hoạ list + tạo).
