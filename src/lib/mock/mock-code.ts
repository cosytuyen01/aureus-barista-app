/**
 * Sinh mã kế tiếp cho bản ghi mock — `ITEM001` → `ITEM002`, `GROUP003` → `GROUP004`.
 *
 * Mã đơn vị giờ do backend tự sinh lúc tạo (payload POST không còn
 * trường mã), nên mock phải tự đặt mã thay cho server. Lấy số lớn nhất đang có
 * cộng một, không dùng `length + 1`: xoá một bản ghi ở giữa rồi tạo mới thì
 * `length + 1` sẽ trùng mã bản ghi cuối.
 */
export function nextMockCode(prefix: string, existing: readonly string[]): string {
  const max = existing.reduce((highest, code) => {
    if (!code.startsWith(prefix)) return highest
    const n = Number(code.slice(prefix.length))
    return Number.isInteger(n) ? Math.max(highest, n) : highest
  }, 0)

  return `${prefix}${String(max + 1).padStart(3, "0")}`
}
