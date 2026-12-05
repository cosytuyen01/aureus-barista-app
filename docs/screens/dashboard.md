# Màn: Dashboard

> Họ **dashboard / trang tĩnh trong app** — ⭐ màn chuẩn của template.
>
> Route: `/dashboard/` → `src/routes/_app.dashboard.tsx`
> Screen: `src/features/app/dashboard/screens/dashboard-screen.tsx` → `DashboardScreen`
> Cập nhật: 2026-12-05 · Đối chiếu code tới commit `68a39f8` và thay đổi chưa commit

## 1. Màn làm gì

**Mục đích nghiệp vụ:** nơi mọi vai trò đáp xuống sau đăng nhập; lời chào + thẻ "bước tiếp theo". Admin có nút mở màn Người dùng. Dự án mới thay nội dung bằng số liệu / widget theo vai trò.

**Vai trò và quyền**

| Vai trò | Vào màn | Xem | Tạo | Sửa | Xoá | Duyệt / Từ chối | Kiểm ở đâu |
|---|---|---|---|---|---|---|---|
| Admin | ✅ | ✅ + nút "Mở Người dùng" | — | — | — | — | `dashboard-screen.tsx:25` |
| User | ✅ | ✅ | — | — | — | — | gate portal `app` (`src/config/portal-access.ts:12`) |

**Phạm vi dữ liệu:** Không chia phạm vi.

**Luồng UI**

| Hành động | Kết quả | Mở gì | API |
|---|---|---|---|
| Bấm "Mở Người dùng" (Admin) | Điều hướng | `/users/` (`APP_ROUTES.users`) | — |

## 2. Có gì tái sử dụng được

| Thứ | Loại | Đường dẫn | Export | Phạm vi | Dùng khi | Không dùng khi |
|---|---|---|---|---|---|---|
| Khung trang | layout | `src/components/layout/app-content-shell.tsx` | `AppContentShell` | Toàn app | Trang trong app có tiêu đề + mô tả | — |
| Thẻ nội dung | component | `src/components/layout/app-card.tsx` | `AppCard` | Toàn app | Khối có tiêu đề; chọn `heightMode` fixed/auto/fill | — |
| Lời chào | component | `src/layouts/protected/greeting-title.tsx` | `GreetingTitle` (default) | Toàn app | Đầu dashboard | — |
| Link nội bộ / ngoài | component | `src/components/navigation/app-link.tsx` | `AppLink` | Toàn app | Link Router trong app; anchor cho http(s), mailto, tel | Scheme không hợp lệ |
| Số liệu dạng thẻ | component | `src/components/layout/statistics-card.tsx`, `statistics-card-grid.tsx` | `StatisticsCard`, `StatisticsCardGrid` | Toàn app | Khi dashboard có KPI | — |

## 3. Cấu trúc file

```text
routes/_app.dashboard.tsx → DashboardScreen
└─ AppContentShell → GreetingTitle + AppCard (nút Users cho Admin)
```

## 4. API

Không gọi API.

## 5. State

Chỉ đọc `useAuthSession().session` (`@/features/auth`). Không Query, không store.

## 6. Bẫy và quyết định đã chốt

- Route con của `_app` chỉ đọc session từ `AuthSessionProvider` — gate, provider, menu và shell nằm ở `src/routes/_app.tsx`; đừng lặp lại ở màn.
- `AppCard` mặc định giữ thân cao cố định; dùng `heightMode="auto"` nếu trang cha cuộn. Thẻ số liệu có thể nhận `href`/`linkLabel`, bỏ điều hướng khi loading; API `sparkline` vẫn được giữ.
- **Còn lệch quy ước:** nút Admin dùng so sánh vai trò inline (`dashboard-screen.tsx:25`).

## 7. Còn thiếu / chờ BE

- Nội dung giữ chỗ; dự án tự thay.
