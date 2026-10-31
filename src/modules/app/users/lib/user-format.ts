/**
 * Định dạng hiển thị dùng chung cho bảng desktop và danh sách mobile — hai nơi
 * cùng vẽ một user nên phải ra cùng một chuỗi.
 */

/** Backend trả ISO 8601; giao diện chỉ cần phần ngày. */
export function formatUserDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}
