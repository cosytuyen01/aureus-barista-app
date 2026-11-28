# Màn: Dev Portal (nội bộ)

> Họ **dev** — gộp mọi trang `_dev*` vào một hồ sơ vì cùng khung.
>
> Layout: `src/routes/_dev.tsx` (`beforeLoad: resolvePortalGate({ portal: "dev" })`)
> Cập nhật: 2026-11-28 · Đối chiếu code tới commit `5b6c17e`

## 1. Từng trang

| Trang | Route | Nội dung |
|---|---|---|
| Giám sát | `/monitoring/` → `src/routes/_dev.monitoring.tsx` | `MonitoringScreen` (`src/routes/-components/dev/monitoring-screen.tsx`) |
| Cờ tính năng | `/feature-flags/` → `src/routes/_dev.feature-flags.tsx` | `RolesAccessTable` (`src/routes/-components/dev/roles-access-table.tsx`) |
| UI kit | `/ui-kit/*` → `src/routes/_dev.ui-kit.*.tsx` | Showcase component dùng chung (`src/routes/-components/dev/*-showcase.tsx`) |

**Quyền:** chỉ Admin — `hasPortalAccess(roles, "dev")` (`src/config/portal-access.ts:12`). Gate chỉ là UX; quyền dữ liệu nằm ở server function và BE.

## 2. Có gì tái sử dụng được

| Thứ | Loại | Đường dẫn | Export | Phạm vi | Dùng khi | Không dùng khi |
|---|---|---|---|---|---|---|
| Showcase | component | `src/routes/-components/dev/` | `AppTreeShowcase`, `AppStepperShowcase`, … | Route-owned | Xem cách dùng component dùng chung | Màn nghiệp vụ |
| Gate portal | lib | `src/features/auth/lib/portal-gate.ts` | `resolvePortalGate` | Toàn app | Layout portal mới | — |

## 3–5. Cấu trúc / API / State

Route-owned trong `src/routes/-components/dev/` (tiền tố `-` = không thành route). Không gọi API nghiệp vụ.

## 6. Bẫy và quyết định đã chốt

- Trang dev không bắt buộc i18n.

## 7. Còn thiếu / chờ BE

Không có.
