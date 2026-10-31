---
report_type: api-documentation
generated_at: "2026-10-22"
source: "src/modules/app/users (services/user-service.ts, types/user.ts, mocks/user-mock-service.ts)"
agent_or_skill: api-docs
---

# API Documentation: Users

## Introduction

Quản lý người dùng của ứng dụng — danh sách user (phân trang server-side) và tạo user mới. Đây là contract mà module mẫu `src/modules/app/users/` đang gọi; mock bám đúng hình dạng dữ liệu này nên tắt `NEXT_PUBLIC_USE_MOCK` là đổi nguồn chứ không đổi hình dạng.

## General Information

| Field | Value |
|-------|-------|
| API Base URL | `https://{host}/api/v1` (FE gọi qua BFF `/api/proxy`) |
| API Version | v1 |
| API Versioning | URL-based (`/api/v1/`) |
| Authentication Method | JWT Bearer (BFF inject từ cookie `app_accessToken`) |
| OpenAPI / Swagger | Chưa xác định — bổ sung khi nối backend thật |

## Authentication

JWT Bearer token trong `Authorization: Bearer {token}` header. Trình duyệt không tự giữ token: `axiosClient` tự chèn tiền tố `/api/proxy`, route BFF chuyển tiếp lên backend và inject `Authorization` từ cookie httpOnly — cookie trình duyệt không được forward.

Xem chi tiết auth flow tại [Auth API](./api-auth.md).

## Endpoints Summary

| Method | Endpoint | Auth Policy | Description |
|--------|----------|-------------|-------------|
| GET | `/api/v1/users` | Required (JWT) | Lấy danh sách người dùng (phân trang server-side) |
| POST | `/api/v1/auth/users` | Required (JWT, role: Admin) | Tạo người dùng mới |

> Cổng quyền phía FE: màn `/users` chỉ mở cho `Admin` (`hasPortalAccess` + `ScreenForbidden`). Backend vẫn phải tự kiểm quyền — đây chỉ là cổng điều hướng.

## Error Codes

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| VALIDATION_ERROR | 400 | Tham số không hợp lệ | Filter/sort sai giá trị cho phép |
| UNAUTHORIZED | 401 | Token không hợp lệ hoặc hết hạn | Chưa đăng nhập / phiên chết |
| FORBIDDEN | 403 | Access denied | Không có quyền truy cập |

> Hình dạng lỗi backend chính: `{ code, message, details?, traceId? }` (camelCase, trả trần không envelope) — FE phân loại theo HTTP status và mã, không parse câu chữ.

## Resources / Endpoints

### GetAll Users

**Endpoint:** `GET /api/v1/users`

**Description:** Lấy danh sách người dùng. Phân trang server-side; lọc theo `keyword`, sắp xếp theo `sortBy`/`sortOrder`, `TotalItem` là tổng sau khi lọc.

**Authentication:** Required (JWT Bearer)

**Request Parameters**

| Name       | In    | Type   | Required | Description                                            |
| ---------- | ----- | ------ | -------- | ------------------------------------------------------ |
| pageNumber | query | int    | Không    | Số trang (1-based, mặc định 1)                         |
| pageSize   | query | int    | Không    | Số bản ghi mỗi trang (mặc định 20, tối đa 100)         |
| keyword    | query | string | Không    | Từ khoá tìm trên `Username` hoặc `FullName`            |
| sortBy     | query | string | Không    | `CreatedAt` \| `FullName` \| `Username` (mặc định `CreatedAt`) |
| sortOrder  | query | string | Không    | `asc` \| `desc` (bắt buộc khi có `sortBy`, mặc định `desc`) |

**Example Response (200 OK):**

```json
{
  "Success": true,
  "Data": [
    {
      "Id": "bf5366aa-ff7b-44fa-8d19-08783ae3cae4",
      "Username": "admin",
      "FullName": "Administrator",
      "IsActive": true,
      "CreatedAt": "2026-09-20T08:09:25Z",
      "Roles": [{ "Code": "Admin", "Name": "Admin" }]
    }
  ],
  "Message": null,
  "TotalItem": 42
}
```

**Response Fields**

| Field      | Type             | Description                                |
| ---------- | ---------------- | ------------------------------------------ |
| Success    | bool             | Luôn `true` khi HTTP 200                   |
| Data       | User[]           | Danh sách user trong trang hiện tại        |
| Message    | string?          | Thông báo thêm (thường `null`)             |
| TotalItem  | int              | Tổng số bản ghi sau khi áp dụng filter     |

**User**

| Field      | Type             | Description                |
| ---------- | ---------------- | -------------------------- |
| Id         | string           | ID user                    |
| Username   | string           | Tên đăng nhập              |
| FullName   | string           | Họ và tên                  |
| IsActive   | bool             | Trạng thái hoạt động       |
| CreatedAt  | string           | Ngày tạo (ISO 8601)        |
| Roles      | UserRoleInfo[]   | Vai trò hệ thống của user  |

**UserRoleInfo**

| Field | Type   | Description                                  |
| ----- | ------ | -------------------------------------------- |
| Code  | string | Mã vai trò — khớp `roles[]` của auth (`Admin`, `User`) |
| Name  | string | Tên hiển thị                                 |

> **Ghi chú FE**: `GET /users` là endpoint **ngoại lệ** dùng envelope phân trang
> `{Success, Data, Message, TotalItem}` PascalCase — khác phần còn lại của BE
> (trả trần). Service FE kiểm hình dạng bằng `assertPagedEnvelope`; envelope
> hỏng thì ném lỗi, không nuốt thành danh sách rỗng.

### Create User

**Endpoint:** `POST /api/v1/auth/users`

**Description:** Tạo người dùng mới. FE chỉ mở form cho `Admin` (ma trận `CREATABLE_ROLES` ở `src/config/roles.ts` là guardrail UX — backend vẫn phải chặn leo thang quyền ở policy).

**Authentication:** Required (JWT Bearer, role: Admin)

**Request Parameters**

| Name     | In   | Type                    | Required | Description                  |
| -------- | ---- | ----------------------- | -------- | ---------------------------- |
| username | body | string                  | Có       | Tên đăng nhập (bắt buộc)     |
| password | body | string                  | Có       | Mật khẩu (bắt buộc)          |
| fullName | body | string                  | Có       | Họ và tên đầy đủ (bắt buộc)  |
| roles    | body | string[]                | Có       | Mã vai trò, non-empty (bắt buộc) |

**Validation Rules**

| Field    | Rules                      |
| -------- | -------------------------- |
| username | Required, non-empty string |
| password | Required, non-empty string |
| fullName | Required, non-empty string |
| roles    | Required, non-empty list — FE luôn gửi đúng 1 phần tử `[role]` |

**Example Request:**

```json
{
  "username": "newuser",
  "password": "P@ss1234",
  "fullName": "Nguyen Van A",
  "roles": ["User"]
}
```

**Example Response (2xx):**

```json
{
  "userId": "user_new001"
}
```

**Response Fields**

| Field  | Type   | Description           |
| ------ | ------ | --------------------- |
| userId | string | ID người dùng vừa tạo |

> Body trả trần (không envelope), FE đọc qua `rawApi`. Mã HTTP chính xác
> (200 hay 201) **chưa xác định** — đối chiếu với backend khi nối API thật.

**Example Response (400 Bad Request):**

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Failed to create user",
  "traceId": "00-74bc073fbc4ebac01692524d538ab61"
}
```

**Example Response (409 Conflict — username đã tồn tại):**

```json
{
  "code": "USERNAME_TAKEN",
  "message": "Username already exists",
  "traceId": "00-74bc073fbc4ebac01692524d538ab61"
}
```

> Mock map lỗi trùng username sang khoá i18n `users.error.usernameTaken`
> (`user-mock-service.ts`). Hành vi backend thật cho case này **chưa xác định** —
> giữ mapping theo HTTP status cho tới khi có contract cuối.

## Change Log

| Date | Change |
|------|--------|
| 2026-10-22 | Trung tính hoá: bỏ mọi trường phạm vi và endpoint chuyển đơn vị; thêm `POST /auth/users` khớp `user-service.ts`; `User` khớp `types/user.ts` (thêm `Roles: [{Code, Name}]`); ghi rõ ngoại lệ envelope phân trang |
| 2026-09-29 | Fix — ADR-0016 §3/§5: Forbid→StatusCode(403), BadRequest→StatusCode(400), xóa JsonPropertyName (PascalCase) |

## Glossary / Definitions

| Term | Definition |
|------|-------------|
| Admin | Vai trò hệ thống — được vào màn `/users` và tạo user |
| User | Vai trò hệ thống mặc định của tài khoản thường |
| PagedEnvelope | `{ Success, Data, Message, TotalItem }` — envelope phân trang PascalCase, chỉ dùng cho endpoint danh sách |
