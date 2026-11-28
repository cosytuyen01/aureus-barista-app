import axiosClient from './axios';
import { ApiRequestError } from './handle-api';

/**
 * Lớp gọi API — backend chính KHÔNG dùng envelope.
 *
 * Thành công trả object hoặc mảng trần; thất bại trả `{ code, message, details, traceId }`.
 * Vì vậy `handleApiOK` (đọc `{ success, data }`) không dùng được ở đây — nó sẽ
 * trả `data: undefined` cho mọi lời gọi thành công.
 *
 * `axiosClient` đã unwrap `response.data` ở interceptor, nên `call` resolve
 * thẳng ra body. Header của response không tới được tầng này.
 *
 * Luôn ném `ApiRequestError` (không phải `Error` trần) để tầng trên còn đọc được
 * `status`/`code`/`traceId` — phân loại lỗi và mã tham chiếu phụ thuộc vào đó.
 *
 * Ngoại lệ: các endpoint danh sách phân trang (`GET /users`)
 * bọc `{ Success, Data, Message, TotalItem }` — kiểm bằng
 * `assertPagedEnvelope`.
 */

function toApiError(error: unknown, fallback: string): ApiRequestError {
  const apiError = ApiRequestError.fromUnknown(error);
  return apiError.message ? apiError : apiError.withMessage(fallback);
}

export async function rawApi<T>(call: Promise<unknown>, fallback: string): Promise<T> {
  try {
    return (await call) as T;
  } catch (error) {
    throw toApiError(error, fallback);
  }
}

/** Biến thể cho GET-by-id: 404 là "không có", không phải lỗi cần ném. */
export async function rawApiOrNull<T>(
  call: Promise<unknown>,
  fallback: string,
): Promise<T | null> {
  try {
    return (await call) as T;
  } catch (error) {
    const apiError = toApiError(error, fallback);
    if (apiError.status === 404) return null;
    throw apiError;
  }
}

/** Envelope `PaginatedResponse<T>` (PascalCase) của các endpoint danh sách. */
export interface PagedEnvelope<T> {
  Success: boolean;
  Data: T[];
  Message: string | null;
  TotalItem: number;
}

/**
 * Kiểm envelope phân trang: `Success: false` hoặc thiếu `Data` → ném lỗi, KHÔNG
 * để hook nuốt thành danh sách rỗng — "chưa có dữ liệu" và "không tải được" là
 * hai điều rất khác với người dùng. `fallback` là thông báo/mã i18n của service
 * (không dùng `Message` của BE vì có service phải map sang i18n).
 */
export function assertPagedEnvelope<T>(resp: unknown, fallback: string): PagedEnvelope<T> {
  const envelope = resp as Partial<PagedEnvelope<T>> | null | undefined;
  const data = envelope?.Data;
  if (envelope?.Success === false || !Array.isArray(data)) {
    throw new ApiRequestError('INVALID_RESPONSE', fallback);
  }
  return {
    Success: true,
    Data: data,
    Message: envelope?.Message ?? null,
    TotalItem: envelope?.TotalItem ?? 0,
  };
}

/**
 * GET một endpoint danh sách phân trang rồi kiểm envelope.
 *
 * Lỗi mạng/HTTP mang `fallback` (khoá i18n của service) làm thông điệp; service
 * cần dịch theo mã lỗi của BE thì truyền `mapError`. Envelope hỏng luôn ném lỗi
 * mang `fallback` (qua `assertPagedEnvelope`), không đi qua `mapError`.
 */
export async function getPaged<T>(
  url: string,
  params: Record<string, unknown> | undefined,
  fallback: string,
  mapError: (error: unknown) => Error = (error) =>
    ApiRequestError.fromUnknown(error).withMessage(fallback)
): Promise<PagedEnvelope<T>> {
  let resp: unknown;
  try {
    resp = await axiosClient.get(url, { params });
  } catch (error) {
    throw mapError(error);
  }
  return assertPagedEnvelope<T>(resp, fallback);
}

/**
 * Kiểm endpoint trả mảng trần (lookup, danh sách con không phân trang). Không
 * phải mảng → ném lỗi, để không có chỗ nào phải đoán "rỗng hay hỏng".
 */
export function assertArray<T>(resp: unknown, fallback: string): T[] {
  if (!Array.isArray(resp)) throw new ApiRequestError('INVALID_RESPONSE', fallback);
  return resp as T[];
}
