# Màn: Trang landing (công khai)

> Họ **landing** — màn chuẩn của họ.
>
> Layout: `src/routes/_landing.tsx` · Route: `/` → `src/routes/_landing.index.tsx`
> Screen: `src/features/landing/screens/home-screen.tsx` → `HomeScreen` (default)
> Cập nhật: 2026-12-05 · Đối chiếu code tới commit `working-tree`

## 1. Màn làm gì

**Mục đích nghiệp vụ:** trang chủ Aureus Barista (W1) — positioning, 4 giá trị cốt lõi (Sạch / Ổn định / Hiệu quả / Tin cậy), nhóm sản phẩm, CTA **Nhận mẫu thử**. Không hiện giá công khai (giá chỉ khi đăng nhập — các màn sau).

**Vai trò và quyền:** công khai. **Phạm vi dữ liệu:** Không có. **Luồng UI:** nav neo section trên trang; CTA mẫu → `#sample`; đăng nhập → `LANDING_LOGIN_HREF`.

## 2. Có gì tái sử dụng được

| Thứ | Loại | Đường dẫn | Export | Phạm vi | Dùng khi | Không dùng khi |
|---|---|---|---|---|---|---|
| Khung nội dung | layout | `src/layouts/landing` | `LandingContainer` | Domain (landing) | Trang công khai | Trang trong app |
| Tiêu đề section | component | `src/features/landing/components/primitives/section-heading.tsx` | `SectionHeading` | Domain (landing) | Section landing | — |
| Nội dung tĩnh home | lib | `src/features/landing/lib/home-content.ts` | `HOME_*` | Domain (landing) | Id / ảnh / href section | Copy user-facing |
| Meta trang | lib | `src/lib/seo/page-head.ts` | `pageTitle`, `createPageHead` | Toàn app | `head` của route | — |

## 3–5. Cấu trúc / API / State

`_landing.tsx` → `_landing.index.tsx` (head + JSON-LD) → `HomeScreen` → `HomeHero` / `HomeValues` / `HomeCategories` / `HomeAbout` / `HomeTestimonials` / `HomeSampleCta`. Không gọi API; form mẫu chỉ `preventDefault` (W5 đầy đủ sau).

## 6. Bẫy và quyết định đã chốt

- Meta trang dùng locale gốc (`DEFAULT_LOCALE`), không theo cookie.
- Nav công khai dùng hash (`/#about`, `/#categories`, `/#sample`, `/#contact`) cho tới khi có route W2–W8.
- Header CTA chính là nhận mẫu; đăng nhập là link phụ.

## 7. Còn thiếu / chờ BE

- Form nhận mẫu đầy đủ (W5) + CRM; trang Liên hệ đầy đủ.
- Đã có: Giới thiệu (`/gioi-thieu/` → `AboutScreen`), danh mục + chi tiết SP, blog.
