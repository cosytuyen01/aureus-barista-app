# Loading, Empty & Error States

| Tình huống | Dùng | Đường dẫn |
|---|---|---|
| Đang tải lần đầu (bảng / danh sách) | `SkeletonTable`, `SkeletonListItem`, `SkeletonListPage` | `src/components/feedback/app-skeleton.tsx` |
| Đang tải trang chi tiết | `DetailScreenSkeleton` | `src/components/feedback/screen-skeletons/` |
| Chưa có bản ghi nào (thay cả màn) | `ScreenEmpty` | `src/components/feedback/screen-empty.tsx` |
| Rỗng do lọc | `FilteredEmptyState` (giữ toolbar + nút xoá lọc) | `src/components/data-display` |
| Khối rỗng nhỏ | `EmptyState` | `src/components/data-display/empty-state.tsx` |
| Lỗi tải cả màn | `ScreenQueryError` | `src/components/feedback/query-error-state.tsx` |
| Lỗi một widget | `QueryErrorState` (nút thử lại gắn đúng query) | cùng file |
| Không có quyền | `ScreenForbidden` | `src/components/feedback/screen-forbidden.tsx` |

## Quy tắc

- Chỉ chặn màn bằng lỗi khi **chưa có dữ liệu**; refetch nền hỏng thì giữ danh sách (mẫu `users-list-screen.tsx`).
- Rỗng thật (chưa có bản ghi) và rỗng do lọc là hai trạng thái khác nhau — đừng dùng `ScreenEmpty` cho kết quả lọc.
- Bảng có cấu hình lưu prefs phải chờ `settings.isHydrated` trước khi vẽ (`SkeletonTableHydrated`).

## Lỗi render

Không có `error.tsx`/`loading.tsx`. Lỗi render bắt ở `errorComponent` của layout (`src/routes/_app.tsx`: `reportError` + `QueryErrorState`) nên sidebar/header còn nguyên; trạng thái chờ route nằm ở `pendingComponent` của route khi cần.
