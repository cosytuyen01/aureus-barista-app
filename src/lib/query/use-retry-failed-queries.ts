"use client"

import { useCallback, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

/**
 * Thử lại mọi query đang lỗi mà màn hình còn dùng — không cần biết query nào hỏng.
 *
 * `type: 'active'` chỉ khớp query có observer đang BẬT: query phạm vi (nhóm/dự án)
 * lỗi thì được gọi lại, còn list đang `enabled: false` chờ phạm vi thì KHÔNG bị
 * kéo chạy với tham số chưa chốt. Phạm vi xong, list tự bật theo `enabled`.
 *
 * `cancelRefetch: false`: bấm lúc query đang tự retry thì nối vào lượt đó thay vì
 * huỷ rồi gọi lại từ đầu.
 */
export function useRetryFailedQueries() {
  const queryClient = useQueryClient()
  const [isRetrying, setIsRetrying] = useState(false)

  const retry = useCallback(async () => {
    setIsRetrying(true)
    try {
      await queryClient.refetchQueries(
        { type: "active", predicate: (query) => query.state.status === "error" },
        { cancelRefetch: false }
      )
    } finally {
      setIsRetrying(false)
    }
  }, [queryClient])

  return { retry, isRetrying }
}
