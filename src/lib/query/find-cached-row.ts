import type { QueryClient, QueryKey } from "@tanstack/react-query"

/**
 * Tìm một dòng `{ Id }` trong mọi cache danh sách dưới `prefix` — paginated
 * (`PagedEnvelope`) lẫn infinite (`InfiniteData<PagedEnvelope>`). Cache giữ
 * kết quả gốc của `queryFn`, không phải bản đã `select`.
 *
 * Dùng cho `placeholderData` của query chi tiết: dòng trong danh sách đủ để vẽ
 * ngay thay vì bắt người dùng nhìn skeleton hết một round-trip. Entry không
 * khớp hình dạng (detail, lookup mảng trần…) bị bỏ qua.
 */
export function findCachedRow<T extends { Id: string }>(
  queryClient: QueryClient,
  prefix: QueryKey,
  id: string
): T | undefined {
  for (const [, data] of queryClient.getQueriesData<unknown>({
    queryKey: prefix,
  })) {
    const pages =
      data && typeof data === "object" && "pages" in data
        ? ((data as { pages?: unknown[] }).pages ?? [])
        : [data]
    for (const page of pages) {
      const rows = (page as { Data?: unknown } | null | undefined)?.Data
      if (!Array.isArray(rows)) continue
      const hit = (rows as T[]).find((row) => row?.Id === id)
      if (hit) return hit
    }
  }
  return undefined
}
