"use client";

import { useEffect } from "react";

import { FallbackShell } from "@/components/feedback/fallback-shell";
import { reportError } from "@/lib/monitoring/report-error";

/**
 * Lưới an toàn cuối: root layout sập, toàn bộ provider đã mất. Lỗi API của
 * màn danh sách không tới đây — screen tự bắt bằng `ScreenQueryError`.
 *
 * `unstable_retry` (Next 16.2+) refetch segment rồi mới reset; `reset` chỉ xoá
 * trạng thái lỗi nên lỗi do dữ liệu sẽ tái diễn ngay — chỉ dùng khi bản Next
 * chưa truyền `unstable_retry`.
 */
export default function GlobalError({
  error,
  reset,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  useEffect(() => {
    reportError(error, { source: "boundary", digest: error.digest });
  }, [error]);

  return (
    <html lang="vi">
      <body>
        <FallbackShell variant="critical" onReset={unstable_retry ?? reset} />
      </body>
    </html>
  );
}
