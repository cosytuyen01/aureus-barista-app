import { parseAsInteger, parseAsString, parseAsStringEnum } from "@/lib/url-state/search-schemas";

/**
 * Bộ parser chung cho các màn có phân trang server-side.
 *
 * BE `GET /<resource>` envelope dùng `pageNumber` (1-based) và `pageSize`
 * (mặc định 20, tối đa 100) — xem `docs/api/templates/TEMPLATE-CRUD.md` §4.
 *
 * `clearOnDefault: true` ở `useQueryStates` giữ URL sạch khi giá trị bằng mặc
 * định (chia sẻ link không kẹp `?page=1&size=20`).
 */
export function paginationParsers() {
  return {
    pageNumber: parseAsInteger.withDefault(1),
    pageSize: parseAsInteger.withDefault(20),
    keyword: parseAsString.withDefault(""),
    sortBy: parseAsString.withDefault(""),
    sortOrder: parseAsStringEnum(["asc", "desc"] as const).withDefault(
      "desc" as const
    ),
  };
}