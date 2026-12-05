/** Giá trị một tham số query trước khi lọc. */
export type QueryParamValue = string | number | boolean | null | undefined

/** Tham số query đã lọc, đưa thẳng vào `axios` (`params`). */
export type QueryParams = Record<string, string | number | boolean>

/**
 * Giữ lại các tham số có giá trị để gửi kèm request.
 *
 * Bỏ `null`, `undefined` và chuỗi rỗng — ô tìm kiếm trống hay bộ lọc chưa chọn
 * không được thành `keyword=` / `filterId=null` trên URL. Giữ `0` và
 * `false` vì đó là giá trị thật. Thứ tự khoá giữ như lúc truyền vào.
 *
 * @returns `undefined` khi không còn tham số nào.
 */
export function compactQuery(
  params: Record<string, QueryParamValue>
): QueryParams | undefined {
  const query: QueryParams = {}
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === "") continue
    query[key] = value
  }
  return Object.keys(query).length > 0 ? query : undefined
}
