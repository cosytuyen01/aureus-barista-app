# Tổng quan nghiệp vụ theo màn hình

> Tổng hợp mục 1 ("Màn làm gì") của các hồ sơ trong `docs/screens/` — **hành vi đã ship**, đối chiếu với code. Chi tiết, bằng chứng `file:line` và API nằm ở hồ sơ từng màn.
> Dự án mới: thay §1 bằng nghiệp vụ thật (`/an-blueprint init` hỏi và điền), thêm dòng §2–§3 mỗi khi có màn mới (`/an-docs sync` nhắc).
> Cập nhật: 2026-11-28 · Đối chiếu code tới commit `5b6c17e`

## 1. Bức tranh chung

Website giới thiệu Aureus Barista (công khai) + khung app/auth template. Hai vai trò `Admin`, `User` (`src/config/roles.ts`). **Dữ liệu không chia phạm vi** — mọi query trả toàn bộ tập dữ liệu. Giá SP không hiện công khai.

Quy trình đã có màn:

```text
Landing (/) → Đăng nhập (/auth/login) → Dashboard (/dashboard) → Người dùng (/users, Admin)
                                       ↘ Dev Portal (/monitoring, /feature-flags, /ui-kit/*, Admin)
```

## 2. Màn theo bước nghiệp vụ

| Bước | Màn | Route | Làm gì | Ai dùng chính | Hồ sơ |
|---|---|---|---|---|---|
| **Công khai** | Trang chủ | `/` | Positioning, 4 giá trị, nhóm SP, CTA nhận mẫu | Khách / lead | [landing-pages](./landing-pages.md) |
| | Đăng nhập | `/auth/login` | Đăng nhập, chuyển theo `redirect` / vai trò | Mọi người | [login](./login.md) |
| **App** | Dashboard | `/dashboard` | Lời chào + bước tiếp theo | Mọi vai trò | [dashboard](./dashboard.md) |
| | Người dùng | `/users` | Danh sách, tìm, tạo tài khoản | Admin | [users-list](./users-list.md) |
| **Nội bộ** | Dev Portal | `/monitoring`, `/feature-flags`, `/ui-kit/*` | Giám sát, cờ, showcase component | Admin | [dev-portal](./dev-portal.md) |

## 3. Vai trò × màn (vào được màn)

| Vai trò | Dashboard | Người dùng | Dev Portal |
|---|---|---|---|
| Admin | ✅ | ✅ | ✅ |
| User | ✅ | ❌ (`ScreenForbidden`) | ❌ |

## 4. Phần quy trình chưa có màn

- Sửa / xoá / chi tiết người dùng; quên mật khẩu.

## 5. Cập nhật file này

Màn mới hoặc bị xoá → sửa §2 và §3 trong cùng change (`/an-docs sync` chỉ ra khi nào cần).
