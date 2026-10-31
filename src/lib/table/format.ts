/**
 * Định dạng ngày cho các bộ lọc của bảng.
 *
 * Tách khỏi `@/lib/format` vì bản đó cố định `en-US`: ngày trong bộ lọc hiện
 * ra kiểu Mỹ ngay cả khi giao diện đang tiếng Việt. Ở đây locale là tham số,
 * lấy từ `localization.dateLocale`.
 *
 * `@/lib/format` giữ nguyên — phần còn lại của app đang dùng.
 */
export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {},
  locale = "en-US",
) {
  if (!date) return "";

  try {
    return new Intl.DateTimeFormat(locale, {
      month: opts.month ?? "long",
      day: opts.day ?? "numeric",
      year: opts.year ?? "numeric",
      ...opts,
    }).format(new Date(date));
  } catch {
    return "";
  }
}
