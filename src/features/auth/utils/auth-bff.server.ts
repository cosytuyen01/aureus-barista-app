import { APP_API_TARGET } from '@/config/env.server';

/**
 * Lớp chống hỏng giữa backend và giao diện.
 *
 * Backend trả JSON trần: thành công là chính đối tượng dữ liệu, thất bại là
 * `{ "error": "message tiếng Anh" }` — không mã lỗi, không bao bọc. Phía trong
 * app thì `handle-api.ts`, interceptor axios và các form đều đọc envelope
 * `{ success, data, errors }`. Dịch ở đây là chỗ rẻ nhất: đổi contract backend
 * chỉ chạm file này thay vì lan ra mọi màn hình.
 */

export type ApiErrorDetail = { code: string; message: string };

export type AuthOkEnvelope<T> = { success: true; data: T; errors: null };

/**
 * Server functions return values rather than HTTP responses, so the status the
 * route handlers used to send travels inside the envelope; the client adapter
 * turns it back into an `ApiRequestError` of the same kind.
 */
export type AuthErrorEnvelope = {
  success: false;
  data: null;
  errors: ApiErrorDetail[];
  status: number;
};

export type AuthEnvelope<T> = AuthOkEnvelope<T> | AuthErrorEnvelope;

export function toEnvelope<T>(data: T): AuthOkEnvelope<T> {
  return { success: true, data, errors: null };
}

export function toErrorEnvelope(
  code: string,
  message: string,
  status: number,
): AuthErrorEnvelope {
  return { success: false, data: null, errors: [{ code, message }], status };
}

/**
 * Bảng tra thông điệp lỗi của backend (`docs/api/api-auth.md` — mục Error Codes).
 *
 * Backend chỉ trả câu tiếng Anh, không có mã. Khớp theo chuỗi là cách duy nhất
 * để phân biệt "sai mật khẩu" với "tài khoản bị khoá" — hai trường hợp cần
 * phản hồi khác nhau ở giao diện. Không khớp thì lùi về `UNKNOWN` và giữ
 * nguyên status, không đoán bừa.
 */
const UPSTREAM_ERRORS: Array<{ match: string; code: string; message: string; status: number }> = [
  {
    match: 'invalid username or password',
    code: 'INVALID_CREDENTIALS',
    message: 'Tên đăng nhập hoặc mật khẩu không đúng',
    status: 401,
  },
  {
    match: 'user is inactive',
    code: 'ACCOUNT_DISABLED',
    message: 'Tài khoản đã bị vô hiệu hoá',
    status: 403,
  },
  {
    match: 'user not found or inactive',
    code: 'ACCOUNT_DISABLED',
    message: 'Tài khoản không tồn tại hoặc đã bị vô hiệu hoá',
    status: 403,
  },
  {
    match: 'token already used or concurrently refreshed',
    code: 'REFRESH_TOKEN_ROTATED',
    message: 'Phiên vừa được làm mới ở nơi khác',
    status: 401,
  },
  {
    match: 'invalid or expired refresh token',
    code: 'REFRESH_TOKEN_INVALID',
    message: 'Phiên đăng nhập đã hết hạn',
    status: 401,
  },
  {
    match: 'refreshtoken is required for logout',
    code: 'REFRESH_TOKEN_REQUIRED',
    message: 'Thiếu thông tin phiên đăng nhập',
    status: 400,
  },
  {
    match: 'invalid refresh token',
    code: 'REFRESH_TOKEN_INVALID',
    message: 'Phiên đăng nhập không hợp lệ',
    status: 400,
  },
  {
    match: 'unauthorized',
    code: 'UNAUTHORIZED',
    message: 'Phiên đăng nhập đã hết hạn',
    status: 401,
  },
];

export function mapUpstreamError(
  raw: unknown,
  upstreamStatus: number,
): { code: string; message: string; status: number } {
  const rawMessage =
    raw && typeof raw === 'object' && 'error' in raw && typeof raw.error === 'string'
      ? raw.error
      : '';
  const needle = rawMessage.toLowerCase();

  // Duyệt theo thứ tự khai báo: chuỗi cụ thể hơn đứng trước chuỗi bao trùm nó
  // ('invalid or expired refresh token' phải xét trước 'invalid refresh token').
  const known = needle ? UPSTREAM_ERRORS.find((entry) => needle.includes(entry.match)) : undefined;
  if (known) {
    return { code: known.code, message: known.message, status: known.status };
  }

  if (upstreamStatus >= 500) {
    return { code: 'UPSTREAM_ERROR', message: 'Máy chủ đang gặp sự cố', status: 502 };
  }

  return {
    code: 'UNKNOWN',
    message: rawMessage || 'Yêu cầu không thực hiện được',
    status: upstreamStatus >= 400 ? upstreamStatus : 400,
  };
}

/** Đọc body upstream một cách an toàn — backend có thể trả rỗng hoặc không phải JSON. */
export async function readUpstreamJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

export function requireApiTarget(loggerPrefix: string): boolean {
  if (!APP_API_TARGET) {
    console.error(`[${loggerPrefix}] API_PROXY_TARGET not configured`);
    return false;
  }
  return true;
}

export function handleBffNetworkError(loggerPrefix: string, err: unknown): AuthErrorEnvelope {
  console.error(`[${loggerPrefix}] Backend unreachable:`, err);
  return toErrorEnvelope('NETWORK_ERROR', 'Không thể kết nối đến server', 502);
}

/** GET upstream rồi bọc kết quả trần vào envelope mà giao diện đang đọc. */
export async function forwardBffGetRequest<T>(
  endpointPath: string,
  token: string,
  loggerPrefix: string,
): Promise<AuthEnvelope<T>> {
  if (!requireApiTarget(loggerPrefix)) {
    return toErrorEnvelope('NETWORK_ERROR', 'Không thể kết nối đến server', 502);
  }

  try {
    const upstream = await fetch(`${APP_API_TARGET}${endpointPath}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });

    const body = await readUpstreamJson(upstream);

    if (!upstream.ok) {
      const { code, message, status } = mapUpstreamError(body, upstream.status);
      return toErrorEnvelope(code, message, status);
    }

    if (body == null) {
      return toErrorEnvelope('EMPTY_DATA', 'API trả về response rỗng', 502);
    }

    return toEnvelope(body as T);
  } catch (err) {
    return handleBffNetworkError(loggerPrefix, err);
  }
}
