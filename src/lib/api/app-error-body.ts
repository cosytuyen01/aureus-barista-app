import type { ApiRequestError } from "./handle-api"

/**
 * Thân response lỗi gốc mà `ApiRequestError` giữ trong `cause` (lỗi axios).
 * Dùng khi cần đọc trường BE trả thêm mà parser chung không giữ lại
 * (`Code`, `Message` PascalCase, `FailedItems`…).
 *
 * @returns `undefined` khi lỗi không đến từ response (mất mạng, timeout) hoặc
 * thân lỗi không phải object JSON.
 */
export function readErrorResponseData(
  error: ApiRequestError
): Record<string, unknown> | undefined {
  const data = (error.cause as { response?: { data?: unknown } } | undefined)
    ?.response?.data
  return data !== null && typeof data === "object"
    ? (data as Record<string, unknown>)
    : undefined
}

/**
 * Lỗi 4xx của BE ECO Farm là `AppErrorResponse` PascalCase (`Code`, `Message`,
 * `Description`, `TraceId`), còn `handleApiError` chỉ đọc khoá camelCase — nên
 * `ApiRequestError.code` rơi về `HTTP_xxx` và mất mã nghiệp vụ. Đọc lại thân
 * lỗi gốc ở đây thay vì sửa parser chung (đổi parser là đổi thông báo lỗi của
 * mọi module khác).
 */
export function readAppErrorBody(error: ApiRequestError): {
  code: string | null
  message: string | null
} {
  const data = readErrorResponseData(error)
  return {
    code: typeof data?.Code === "string" && data.Code ? data.Code : null,
    message:
      typeof data?.Message === "string" && data.Message ? data.Message : null,
  }
}
