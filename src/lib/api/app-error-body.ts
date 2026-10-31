import type { ApiRequestError } from "./handle-api"

/**
 * Lỗi 4xx của backend là `AppErrorResponse` PascalCase (`Code`, `Message`,
 * `Description`, `TraceId`), còn `handleApiError` chỉ đọc khoá camelCase — nên
 * `ApiRequestError.code` rơi về `HTTP_xxx` và mất mã nghiệp vụ. Đọc lại thân
 * lỗi gốc ở đây thay vì sửa parser chung (đổi parser là đổi thông báo lỗi của
 * mọi module khác).
 */
export function readAppErrorBody(error: ApiRequestError): {
  code: string | null
  message: string | null
} {
  const data = (
    error.cause as
      | { response?: { data?: { Code?: unknown; Message?: unknown } } }
      | undefined
  )?.response?.data
  return {
    code: typeof data?.Code === "string" && data.Code ? data.Code : null,
    message:
      typeof data?.Message === "string" && data.Message ? data.Message : null,
  }
}
