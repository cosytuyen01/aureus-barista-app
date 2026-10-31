export const DATE_TIME_FORMAT = "HH:mm - DD/MM/YYYY"
export const DATE_FORMAT = "DD/MM/YYYY"

export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {}
) {
  if (!date) return ""

  try {
    return new Intl.DateTimeFormat("en-US", {
      month: opts.month ?? "long",
      day: opts.day ?? "numeric",
      year: opts.year ?? "numeric",
      ...opts,
    }).format(new Date(date))
  } catch (_err) {
    return ""
  }
}

/** Ô trống trên bảng, thẻ chi tiết, danh sách mobile. */
export const EM_DASH = "—"

const DEFAULT_LOCALE = "vi-VN"

export function orDash(value: string | null | undefined): string {
  return value?.trim() ? value : EM_DASH
}

/** Backend trả ISO 8601; giao diện chỉ cần phần ngày (`dd/MM/yyyy` với vi-VN). */
export function formatDayDate(
  value: string | null | undefined,
  locale: string = DEFAULT_LOCALE
): string {
  if (!value) return EM_DASH
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? EM_DASH
    : date.toLocaleDateString(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
}
