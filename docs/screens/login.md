# Màn: Đăng nhập

> Họ **auth** — màn chuẩn của họ.
>
> Route: `/auth/login/` → `src/routes/auth.login.tsx`
> Screen: `src/features/auth/screens/login-screen.tsx` → `LoginScreen` (default)
> Cập nhật: 2026-11-28 · Đối chiếu code tới commit `5b6c17e`

## 1. Màn làm gì

**Mục đích nghiệp vụ:** đăng nhập bằng tài khoản + mật khẩu, ghi nhớ đăng nhập, rồi chuyển tới `redirect` an toàn hoặc trang mặc định theo vai trò. Đã đăng nhập mà vào màn này thì bị chuyển đi ngay ở `beforeLoad`.

**Vai trò và quyền:** công khai. Mock (`APP_USE_MOCK`) tự ký token bằng `JWT_SECRET`; tắt mock + đặt `API_PROXY_TARGET` là gọi BE thật (`CLAUDE.md` → Repo truths).

**Phạm vi dữ liệu:** Không có.

**Luồng UI**

| Hành động | Kết quả | Mở gì | API |
|---|---|---|---|
| Gửi form | Ghi cookie phiên (server), điều hướng | `redirect` hợp lệ hoặc trang mặc định | `loginFn` → `POST /auth/login` |
| Vào khi đã đăng nhập | Chuyển hướng ngay | `resolveSignedInRedirectPath` | `fetchPortalState` |

## 2. Có gì tái sử dụng được

| Thứ | Loại | Đường dẫn | Export | Phạm vi | Dùng khi | Không dùng khi |
|---|---|---|---|---|---|---|
| Khung trang auth | component | `src/features/auth/components/auth-wrapper.tsx` | `AuthWrapper` (default) | Domain (auth) | Trang auth khác (quên mật khẩu…) | — |
| Thẻ form | component | `src/features/auth/components/form-card.tsx` | `FormCard` (default) | Domain (auth) | Form auth | — |
| Ô nhập nổi nhãn | component | `src/components/data-entry/app-floating-input.tsx` | `AppFloatingInput` (default) | Toàn app | Form ngắn kiểu auth | Form quản trị dày |
| Lọc redirect | lib | `src/lib/auth/login-redirect.ts` | `isSafeRedirectPath`, `resolveSignedInRedirectPath` | Toàn app | Mọi tham số `redirect` | — |

## 3. Cấu trúc file

```text
routes/auth.login.tsx (validateSearch lọc redirect + beforeLoad chuyển nếu đã đăng nhập)
└─ LoginScreen → AuthWrapper → LoginForm (FormCard + AppFloatingInput)
```

## 4. API

| Method | Path | Service | Hook | Ghi chú contract |
|---|---|---|---|---|
| POST | `/auth/login` | `loginFn` (`src/features/auth/server/auth-functions.ts:65`) | `useLogin` | `docs/api/api-auth.md` |
| POST | `/auth/refresh` | `refreshFn` (`auth-functions.ts:179`) | — (scheduler) | Token lưu cookie httpOnly |

## 5. State

- Server: session qua `fetchPortalState` (`src/features/auth/lib/portal-gate.ts`).
- Form: `react-hook-form` + `loginSchema`. Không store.

## 6. Bẫy và quyết định đã chốt

- `redirect` chỉ lọc **một chỗ** (`validateSearch` ở route) — giá trị không an toàn bị bỏ, tránh open redirect; đừng đọc thẳng query ở form.

## 7. Còn thiếu / chờ BE

- Chưa có quên mật khẩu / đổi mật khẩu.
