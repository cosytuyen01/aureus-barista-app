"use client"

import { useEffect } from "react"

import { QueryErrorState } from "@/components/feedback"
import { ApiRequestError } from "@/lib/api/handle-api"
import { useT } from "@/lib/i18n/context"
import { reportError } from "@/lib/monitoring/report-error"

/**
 * Bug render trong App Portal. File nằm dưới `app/app/layout.tsx` nên sidebar và
 * header vẫn còn — người dùng đi được sang màn khác thay vì gặp trang 500 toàn màn.
 *
 * Lỗi API của màn danh sách không tới đây (screen tự bắt bằng `ScreenQueryError`);
 * boundary này chỉ nhận lỗi ném ra trong lúc render.
 *
 * `unstable_retry` (Next 16.2+) refetch segment rồi mới reset; `reset` chỉ xoá
 * trạng thái lỗi — chỉ dùng khi bản Next chưa truyền `unstable_retry`.
 */
export default function AppPortalError({
  error,
  reset,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  reset: () => void
  unstable_retry?: () => void
}) {
  const { dict } = useT()

  useEffect(() => {
    reportError(error, { source: "boundary", digest: error.digest })
  }, [error])

  // Lỗi API lọt tới đây vẫn nói theo loại lỗi; còn lại là bug render — không phải "chưa tải được dữ liệu".
  const copy = error instanceof ApiRequestError ? undefined : dict.errors.unexpected

  return (
    <QueryErrorState
      error={error}
      onRetry={unstable_retry ?? reset}
      title={copy?.title}
      description={copy?.description}
      className="mx-3 mt-6 rounded-lg border border-dashed bg-card px-4 md:mx-5"
    />
  )
}
