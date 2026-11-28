# Màn: Trang landing (công khai)

> Họ **landing** — màn chuẩn của họ.
>
> Layout: `src/routes/_landing.tsx` · Route: `/` → `src/routes/_landing.index.tsx`
> Screen: `src/features/landing/screens/home-screen.tsx` → `HomeScreen` (default)
> Cập nhật: 2026-11-28 · Đối chiếu code tới commit `5b6c17e`

## 1. Màn làm gì

**Mục đích nghiệp vụ:** trang giới thiệu công khai + nút đăng nhập. Route khai `head` (meta, Organization JSON-LD) cho SEO.

**Vai trò và quyền:** công khai. **Phạm vi dữ liệu:** Không có. **Luồng UI:** nút đăng nhập → `LANDING_LOGIN_HREF` (`src/config/nav`).

## 2. Có gì tái sử dụng được

| Thứ | Loại | Đường dẫn | Export | Phạm vi | Dùng khi | Không dùng khi |
|---|---|---|---|---|---|---|
| Khung nội dung | layout | `src/layouts/landing` | `LandingContainer` | Domain (landing) | Trang công khai | Trang trong app |
| Tiêu đề section | component | `src/features/landing/components/primitives/section-heading.tsx` | `SectionHeading` | Domain (landing) | Section landing | — |
| Meta trang | lib | `src/lib/seo/page-head.ts` | `pageTitle`, `createPageHead` | Toàn app | `head` của route | — |

## 3–5. Cấu trúc / API / State

`_landing.tsx` → `_landing.index.tsx` (head + JSON-LD) → `HomeScreen`. Không gọi API, không state.

## 6. Bẫy và quyết định đã chốt

- Meta trang dùng locale gốc (`DEFAULT_LOCALE`), không theo cookie.

## 7. Còn thiếu / chờ BE

- Nội dung giữ chỗ; dự án tự thay.
