---
report_type: api-documentation
generated_at: "2026-10-22"
source: "src/features/auth/server/auth-functions.ts (server functions) + src/features/auth (constants, auth-cookies.server, auth-bff.server, auth-claims, auth-mock.server)"
agent_or_skill: api-docs
---

# API Documentation: Authentication (Auth)

> **Cập nhật 2026-11-01 — app chạy TanStack Start.** Giao diện không còn gọi route HTTP `/api/auth/*`. Mỗi thao tác bên dưới giờ là một **server function** (`src/features/auth/server/auth-functions.ts`), gọi qua `authService` (`src/features/auth/services/auth-service.ts`); URL nội bộ `/_serverFn/…` do framework sinh, không phải contract công khai.
>
> | Mục cũ (BFF) | Server function |
> | --- | --- |
> | `POST /api/auth/login` | `loginFn({ data: { username, password } })` |
> | `GET /api/auth/me` | `meFn()` |
> | `POST /api/auth/refresh` | `refreshFn()` |
> | `POST /api/auth/logout` | `logoutFn()` |
> | `POST /api/auth/logout-all` | `logoutAllFn()` |
> | — | `getSessionFn()`, `getPortalStateFn()` (cổng route) |
>
> - Envelope giữ nguyên `{ success, data, errors }`; lỗi kèm thêm `status` (HTTP status cũ) vì server function trả giá trị thay vì response — client dựng lại `ApiRequestError` cùng `kind`.
> - Cookie `app_refreshToken` / `app_sessionId` giờ có path `/_serverFn`; bản sao ở path cũ `/api/auth` bị xoá khi đăng nhập/đăng xuất.
> - Cờ mock: `VITE_USE_MOCK_AUTH` (thay `NEXT_PUBLIC_USE_MOCK_AUTH`).
> - Phần contract với **backend** (`{API_PROXY_TARGET}/auth/*`, bảng chuỗi lỗi upstream, mã lỗi) không đổi. Các mục `/api/auth/*` bên dưới giữ để đối chiếu hành vi.

## Introduction

Nhóm endpoint xác thực và quản lý phiên — đăng nhập, đăng xuất, thu hồi mọi phiên, làm mới token và đọc hồ sơ. Đây là contract **BFF** (`src/app/api/auth/*`) mà giao diện gọi trực tiếp; route handler chuyển tiếp lên backend thật hoặc chạy mock tuỳ `NEXT_PUBLIC_USE_MOCK_AUTH`.

## General Information

| Field                 | Value                                       |
| --------------------- | ------------------------------------------- |
| API Base URL          | `/api/auth` (cùng origin với app)           |
| API Version           | v1                                          |
| API Versioning        | URL path (backend thật: `{API_PROXY_TARGET}` gồm cả tiền tố version) |
| Authentication Method | JWT Bearer (cookie httpOnly; trình duyệt không thấy token) |
| Mock                  | `NEXT_PUBLIC_USE_MOCK_AUTH` (mặc định `true`) — token mock ký bằng `JWT_SECRET` |

## Authentication

**Cơ chế:** token KHÔNG bao giờ nằm trong body trả cho trình duyệt — chỉ nằm trong cookie. Route handler đọc cookie, chuyển tiếp token lên backend.

**Cookie set bởi login/refresh:**

| Cookie               | httpOnly | Path        | Nội dung / vai trò |
| -------------------- | -------- | ----------- | ------------------ |
| `app_accessToken`    | Có       | `/`         | Access token JWT; maxAge bám `expiresAt` của token |
| `app_refreshToken`   | Có       | `/api/auth` | Refresh token; chỉ route auth đọc được |
| `app_sessionId`      | Có       | `/api/auth` | ID phiên — gửi lại khi logout để thu hồi đúng phiên |
| `app_authState`      | **Không** | `/`        | `{ authenticated, expiresAt, roles[] }` — client đọc được để dựng giao diện |

Thuộc tính chung: `secure` theo `NODE_ENV=production`, `sameSite: "lax"`, domain gốc khi chạy nhiều subdomain (app/dev), trống cho host một-origin (localhost, `*.vercel.app`).

**Nguồn sự thật của `roles`:** route login/refresh ghi mảng `roles` backend trả vào cookie `authState`; cổng giao diện (`readAuthClaims` ở `src/lib/auth/auth-claims.ts`) đọc **từ cookie này, không giải mã role từ JWT** (tên claim role do backend quyết định, không đáng làm chỗ dựa). `src/proxy.ts` + `hasPortalAccess(roles, portal)` (`src/config/portal-access.ts`) quyết định cổng: App Portal mở cho mọi vai trò hợp lệ, Dev Portal (`/monitoring`, `/feature-flags`, `/ui-kit/*`) chỉ `Admin`. Cổng chỉ quyết điều hướng — dữ liệu vẫn do backend tự kiểm quyền.

**Token lifecycle:**

- Access token hết hạn → bộ hẹn giờ (auth refresh scheduler) gọi `/api/auth/refresh` trước hạn.
- Refresh token hết hạn hoặc hỏng → route xoá cookie, client đá về `/auth/login`.

### Authentication Example

```bash
# Đăng nhập qua BFF
curl -X POST https://{host}/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"P@ss1234"}' -c cookies.txt

# Gọi API có auth (BFF chung /api/proxy tự inject Bearer từ cookie)
curl https://{host}/api/proxy/auth/me -b cookies.txt
```

## Envelope

Mọi route `/api/auth/*` trả envelope thống nhất:

```json
{ "success": true, "data": {}, "errors": null }
{ "success": false, "data": null, "errors": [{ "code": "INVALID_CREDENTIALS", "message": "…" }] }
```

## Endpoints Summary

| Method | Endpoint                   | Auth      | Description                                     |
| ------ | -------------------------- | --------- | ----------------------------------------------- |
| POST   | `/api/auth/login`          | None      | Đăng nhập username + password, set cookie phiên |
| GET    | `/api/auth/me`             | Cookie    | Hồ sơ người dùng hiện tại                       |
| POST   | `/api/auth/refresh`        | Cookie    | Làm mới access token bằng refresh token         |
| POST   | `/api/auth/logout`         | Cookie    | Thu hồi phiên hiện tại + xoá cookie             |
| POST   | `/api/auth/logout-all`     | Cookie    | Thu hồi mọi phiên của tài khoản + xoá cookie    |

> Backend thật nhận thêm `POST /auth/users` (tạo user) — xem [Users API](./api-users.md). Template chỉ giữ 5 endpoint trên; các luồng chọn/đổi không gian làm việc đã bị gỡ khỏi cả mã lẫn tài liệu.

## Error Codes

Lỗi **do BFF tự sinh** (không cần backend): `VALIDATION`, `REFRESH_TOKEN_REQUIRED`, `REFRESH_TOKEN_INVALID`, `NETWORK_ERROR`, `UPSTREAM_ERROR`, `EMPTY_DATA`, `INVALID_CREDENTIALS` (mock).

Lỗi **map từ upstream**: backend trả câu tiếng Anh trong `error`; `mapUpstreamError` (`src/features/auth/utils/auth-bff.ts`) khớp theo chuỗi:

| Chuỗi upstream (không phân biệt hoa thường) | Code BFF trả | HTTP |
| ------------------------------------------- | ------------ | ---- |
| `invalid username or password`              | `INVALID_CREDENTIALS` | 401 |
| `user is inactive` / `user not found or inactive` | `ACCOUNT_DISABLED` | 403 |
| `token already used or concurrently refreshed` | `REFRESH_TOKEN_ROTATED` | 409 (xem Refresh) |
| `invalid or expired refresh token`          | `REFRESH_TOKEN_INVALID` | 401 |
| `refreshtoken is required for logout`       | `REFRESH_TOKEN_REQUIRED` | 400 |
| `invalid refresh token`                     | `REFRESH_TOKEN_INVALID` | 400 |
| `unauthorized`                              | `UNAUTHORIZED` | 401 |

> Danh sách chuỗi trên lấy từ backend trước đây; backend mới có thể trả câu khác — **chưa xác định**. Không khớp gì thì BFF lùi về `UNKNOWN` và giữ nguyên status; upstream 5xx → `UPSTREAM_ERROR` 502.

## Resources / Endpoints

### Login

**Endpoint:** `POST /api/auth/login`

**Description:** Đăng nhập với username và password. Thành công: set cookie phiên (xem bảng ở mục Authentication), body trả session KHÔNG chứa token.

**Authentication:** None

**Request Body**

| Name     | Type   | Required | Description              |
| -------- | ------ | -------- | ------------------------ |
| username | string | Có       | Tên đăng nhập            |
| password | string | Có       | Mật khẩu                 |

**Validation Rules**

| Field    | Rules                      |
| -------- | -------------------------- |
| username | Required, non-empty string |
| password | Required, non-empty string |

**Example Request:**

```json
{
  "username": "admin",
  "password": "P@ss1234"
}
```

**Example Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "expiresAt": "2026-09-20T08:09:25Z",
    "sessionId": "sess_xyz789",
    "roles": ["Admin"]
  },
  "errors": null
}
```

**Response Fields**

| Field     | Type     | Description                                        |
| --------- | -------- | -------------------------------------------------- |
| ExpiresAt | string   | ISO 8601 UTC — thời điểm access token hết hạn      |
| SessionId | string   | ID phiên làm việc (mock: UUID)                     |
| Roles     | string[] | Danh sách vai trò backend trả (cũng ghi vào `app_authState`) |

**Hành vi:**

- Mock (`NEXT_PUBLIC_USE_MOCK_AUTH=true`): khớp tài khoản trong `src/features/auth/mocks/auth-users.mock.ts`, ký token bằng `JWT_SECRET` (HS256), access token sống 15 phút.
- Thật: chuyển tiếp `{ username, password }` lên `POST {API_PROXY_TARGET}/auth/login`, thử lại đúng một lần khi rớt kết nối đầu; thiếu `accessToken`/`expiresAt` trong response upstream → `UPSTREAM_ERROR` 502.

**Example Response (401 Unauthorized):**

```json
{
  "success": false,
  "data": null,
  "errors": [{ "code": "INVALID_CREDENTIALS", "message": "Tên đăng nhập hoặc mật khẩu không đúng" }]
}
```

---

### GetMe

**Endpoint:** `GET /api/auth/me`

**Description:** Hồ sơ người dùng hiện tại. Không cache ở bất kỳ tầng nào (`Cache-Control: no-store`).

**Authentication:** Cookie `app_accessToken` (401 nếu thiếu)

**Request Parameters**

Không có.

**Example Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "userId": "bf5366aa-ff7b-44fa-8d19-08783ae3cae4",
    "username": "admin",
    "roles": ["Admin"],
    "fullName": "Administrator",
    "email": null,
    "avatarUrl": null
  },
  "errors": null
}
```

**Response Fields**

| Field     | Type             | Description                                        |
| --------- | ---------------- | -------------------------------------------------- |
| UserId    | string           | ID người dùng                                      |
| Username  | string           | Tên đăng nhập                                      |
| Roles     | string[]         | Danh sách vai trò                                  |
| FullName  | string           | Họ và tên                                          |
| Email     | string?          | Tuỳ chọn — backend chưa cam kết (**chưa xác định**)|
| AvatarUrl | string?          | Tuỳ chọn — backend chưa cam kết (**chưa xác định**)|

**Hành vi:**

- Mock: đọc claim từ token + `authState`, trả hồ sơ tài khoản mock tương ứng.
- Thật: chuyển tiếp `GET {API_PROXY_TARGET}/auth/me` kèm `Authorization: Bearer`, bọc kết quả trần vào envelope.

---

### Refresh

**Endpoint:** `POST /api/auth/refresh`

**Description:** Làm mới access token. Refresh token nằm trong cookie httpOnly nên bước chuyển tiếp bắt buộc chạy phía server.

**Authentication:** Cookie `app_refreshToken` (bắt buộc)

**Request Body**

Không có — BFF tự đọc `app_refreshToken` (và `app_sessionId`) từ cookie.

**Example Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "expiresAt": "2026-09-20T08:24:25Z",
    "sessionId": "sess_xyz789",
    "roles": ["Admin"]
  },
  "errors": null
}
```

**Response Fields:** như Login.

**Hành vi:**

- Response thiếu `roles` → giữ mảng đang có trong `authState` (không ghi đè bằng `[]`).
- Backend xoay refresh token mỗi lần gọi → BFF luôn ghi lại toàn bộ cookie.
- Upstream `REFRESH_TOKEN_ROTATED` (token bị xoay ở tab khác) → BFF trả **409** và **giữ cookie hiện tại** để client thử lại một lần thay vì đá người dùng ra ngoài. Backend còn giữ hành vi xoay token hay không **chưa xác định**.
- Lỗi khác → xoá cookie và trả 401.

---

### Logout

**Endpoint:** `POST /api/auth/logout`

**Description:** Thu hồi đúng phiên hiện tại — `sessionId` lấy từ cookie, không tin client. Cookie **luôn** bị xoá kể cả khi backend lỗi.

**Authentication:** Cookie (refresh token trong cookie)

**Request Body / Response**

Không cần body. Thành công trả `{ "success": true, "data": null, "errors": null }` (204-không-đọc nội dung ở FE).

---

### LogoutAll

**Endpoint:** `POST /api/auth/logout-all`

**Description:** Thu hồi mọi phiên của tài khoản — dùng khi nghi ngờ lộ mật khẩu. Backend tự suy ra user từ refresh token, không nhận `userId` từ client.

**Authentication:** Cookie (refresh token trong cookie)

**Request Body / Response**

Không cần body. Response như Logout.

## Change Log

| Date       | Change |
| ---------- | ------ |
| 2026-10-22 | **Rewrite:** tài liệu hoá contract BFF `/api/auth/*` (login, me, refresh, logout, logout-all); bỏ `resolve`, `switch-context`, `onboarding`, `roles` và mọi trường phạm vi; cookie `app_*` httpOnly (`app_authState` đọc được từ client); `roles` lấy từ `authState`, không từ JWT; bổ sung bảng ánh xạ lỗi upstream |
| 2026-09-29 | Error responses chuẩn hóa sang format thống nhất (ADR-0016, bản gốc) |
| 2026-09-20 | Initial documentation — Auth controller với 9 endpoints |
