/**
 * Ngày không kèm giờ — `YYYY-MM-DD`.
 *
 * Quy ước dùng chung cho URL state và API: `fromDate`/`toDate` của nhật ký
 * canh tác, `WorkDate`… Mọi chỗ đọc/ghi đều quy về **ngày lịch địa phương**,
 * không bao giờ qua `toISOString()` — ISO là UTC nên ở UTC+7 sẽ lệch một ngày.
 */

/** Định dạng ngày dùng cho URL và API. */
export const DATE_ONLY_FORMAT = "YYYY-MM-DD"

/** Chuỗi ngày hợp lệ — `YYYY-MM-DD` và là ngày có thật trong lịch. */
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/**
 * Ngày không kèm giờ có hợp lệ không.
 *
 * Dùng `Date.UTC` để kiểm tra ngày có tồn tại hay không (29/02 năm không nhuận
 * phải bị từ chối) — nhưng chỉ để **kiểm tra**, không để làm mốc thời gian.
 */
export function isValidDateOnly(value: string): boolean {
  if (!DATE_ONLY_PATTERN.test(value)) return false
  const [year, month, day] = value.split("-").map(Number)
  if (year < 1 || month < 1 || month > 12 || day < 1) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

/**
 * `YYYY-MM-DD` → `Date` lúc **nửa đêm giờ địa phương**.
 *
 * Dùng `new Date(y, m - 1, d)` chứ không phải `new Date("2026-05-20")`:
 * chuỗi ISO không kèm giờ được JS hiểu là **UTC**, nên ở UTC+7 sẽ ra 13:00
 * ngày trước đó — lệch một ngày.
 */
export function parseDateOnly(value: string | null | undefined): Date | null {
  if (!value) return null
  if (!isValidDateOnly(value)) return null
  const [year, month, day] = value.split("-").map(Number)
  return new Date(year, month - 1, day)
}

/**
 * `Date` → `YYYY-MM-DD` theo giờ địa phương.
 *
 * Dùng `getFullYear`/`getMonth`/`getDate` (giờ địa phương), **không** dùng
 * `toISOString()` (giờ UTC).
 */
export function formatDateOnly(value: Date | null | undefined): string {
  if (!value || Number.isNaN(value.getTime())) return ""
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, "0")
  const day = String(value.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}
