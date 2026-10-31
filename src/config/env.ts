/**
 * Điểm đọc biến môi trường duy nhất của app.
 *
 * Template chạy được không cần backend: `APP_USE_MOCK` mặc định bật. Mock bám
 * đúng contract trong `docs/api/api-auth.md` và `docs/api/api-users.md`, nên tắt
 * cờ này là đổi nguồn dữ liệu chứ không đổi hình dạng dữ liệu.
 */

export const APP_API_TARGET = (process.env.API_PROXY_TARGET ?? "").replace(
  /\/$/,
  ""
)

export const APP_DEV_SECRET = (
  process.env.DEV_SECRET ??
  process.env.NEXT_PUBLIC_DEV_SECRET ??
  ""
).trim()

export const APP_AUTH_USE_MOCK =
  (process.env.NEXT_PUBLIC_USE_MOCK_AUTH ?? "true").trim() !== "false"

export type AppEnv = "development" | "staging" | "production"

const RAW_APP_ENV = process.env.NEXT_PUBLIC_APP_ENV?.trim()

/**
 * Môi trường triển khai — KHÁC `NODE_ENV`: build staging cũng chạy `next build`
 * nên `NODE_ENV` vẫn là `production`.
 *
 * Không set hoặc gõ sai thì coi là `production` (fail-closed), trừ `next dev`
 * — `NODE_ENV=development` chỉ xảy ra khi chạy dev server, không bao giờ ở bản build.
 */
export const APP_ENV: AppEnv =
  RAW_APP_ENV === "development" ||
  RAW_APP_ENV === "staging" ||
  RAW_APP_ENV === "production"
    ? RAW_APP_ENV
    : process.env.NODE_ENV === "development"
      ? "development"
      : "production"

/** Chi tiết kỹ thuật của lỗi (status, endpoint, stack) — không bao giờ hiện cho người dùng thật. */
export const APP_SHOW_ERROR_DETAILS = APP_ENV !== "production"

/**
 * Dữ liệu module (vd `users`) dùng mock khi chưa có backend; mỗi module đổi
 * mock/API ở barrel `services/index.ts`.
 */
export const APP_USE_MOCK =
  (process.env.NEXT_PUBLIC_USE_MOCK ?? "true").trim() !== "false"
