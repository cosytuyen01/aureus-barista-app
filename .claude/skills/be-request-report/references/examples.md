# Ví dụ: Report Content → báo cáo

Rút từ các yêu cầu thật đã gửi BE, viết lại theo template hiện hành. Một số yêu cầu BE đã làm xong; ví dụ chỉ minh hoạ khuôn. Với yêu cầu như vậy, bước 3 của quy trình (đối chiếu tài liệu API) sẽ thấy field đã có và báo user thay vì tạo báo cáo trùng.

## 1. `supplement` → `plans/reports/be-supplement-261015-1500-users-add-response-fields.md`

**Report Content:** `API List, GetById của users: thêm FullName (Họ tên), Email (Email), Phone (Số điện thoại) vào response.`

```markdown
# Yêu cầu BE: Bổ sung field vào response của API List, GetById users

> Tài liệu tham chiếu: `docs/api/api-users.md`

## Tóm tắt

FE cần bổ sung 3 field vào response data của 2 API users: **List** và **GetById**.

## API cần cập nhật

| Name    | Endpoint                  | Mô tả                |
| ------- | ------------------------- | -------------------- |
| List    | `GET /api/v1/users`       | Liệt kê người dùng   |
| GetById | `GET /api/v1/users/{id}`  | Chi tiết người dùng  |

## Field cần thêm vào response data

Áp dụng cho cả **List** (mỗi phần tử trong mảng) và **GetById**:

| Field       | Mô tả           |
| ----------- | --------------- |
| `FullName`  | Họ tên          |
| `Email`     | Email           |
| `Phone`     | Số điện thoại   |
```

## 2. `adjust` → `plans/reports/be-adjust-261005-1410-auth-getroles-code-name.md`

**Report Content:** `GetRoles (GET /api/v1/auth/roles): tách code và name. code = name hiện tại (Admin, User); name = nhãn tiếng Việt: Admin → Quản trị hệ thống, User → Người dùng. Client đang đọc name sẽ bị đổi giá trị, FE sẽ đồng bộ khi BE deploy.`

```markdown
# Yêu cầu BE: Điều chỉnh RoleDto của API GetRoles

> Tài liệu tham chiếu: `docs/api/api-auth.md`

## Tóm tắt

FE cần điều chỉnh `RoleDto` của API auth **GetRoles**: tách `code` (mã hệ thống) và `name` (nhãn hiển thị tiếng Việt).

## API cần điều chỉnh

| Name     | Endpoint                 | Mô tả                                       |
| -------- | ------------------------ | ------------------------------------------- |
| GetRoles | `GET /api/v1/auth/roles` | Lấy danh sách tất cả vai trò trong hệ thống |

## Nội dung điều chỉnh

| Mục    | Hiện tại       | Cần điều chỉnh                            |
| ------ | -------------- | ----------------------------------------- |
| `code` | Chưa có        | Thêm mới, giá trị = `name` hiện tại       |
| `name` | `Admin`, `User`| Nhãn tiếng Việt theo bảng ánh xạ bên dưới |

| `code`  | `name`               |
| ------- | -------------------- |
| `Admin` | Quản trị hệ thống    |
| `User`  | Người dùng           |

## Ghi chú

- Client đang đọc `name` sẽ nhận giá trị mới; FE đồng bộ khi BE deploy.
```

## 3. `new` → `plans/reports/be-new-261005-1602-users-sessions.md`

**Report Content:** `Thêm GET /api/v1/users/{userId}/sessions để xem phiên đăng nhập của user. Chỉ trả session còn hiệu lực, mới nhất lên trước. Response: Id, Device, IpAddress, CreatedAt.`

```markdown
# Yêu cầu BE: Thêm API danh sách phiên đăng nhập của user

> File tài liệu cần bổ sung: `docs/api/api-users.md`

## Tóm tắt

FE cần thêm API `GET /api/v1/users/{userId}/sessions` để xem phiên đăng nhập của user.

## Nghiệp vụ

| Quy tắc          | Mô tả                        |
| ---------------- | ---------------------------- |
| Lọc theo trạng thái | Chỉ trả session còn hiệu lực |
| Sắp xếp          | Session mới nhất lên trước   |

## API cần thêm

| Endpoint                                  | Mô tả                     |
| ----------------------------------------- | ------------------------- |
| `GET /api/v1/users/{userId}/sessions`     | Phiên đăng nhập của user  |

## Request

| Name      | In     | Type   | Required | Mô tả                  |
| --------- | ------ | ------ | -------- | ---------------------- |
| `userId`  | `path` | `Guid` | Có       | ID user cần xem session |

## Response

| Field      | Mô tả                  |
| ---------- | ---------------------- |
| `Id`       | ID phiên đăng nhập     |
| `Device`   | Thiết bị đăng nhập     |
| `IpAddress`| Địa chỉ IP             |
| `CreatedAt`| Thời điểm đăng nhập    |
```

## 4. `bug` → `plans/reports/be-bug-261008-1118-auth-getme-roles-empty.md`

**Report Content:** `GET /api/v1/auth/me trả roles: [] cho user đã được gán role qua POST /api/v1/users/{id}/roles. User 11111111-1111-1111-1111-111111111111, Role 22222222-2222-2222-2222-222222222222. Đã kiểm tra OK: POST và GET /users/{id}/roles. Mong đợi: GetMe trả role đã gán.`

```markdown
# Báo lỗi BE: GetMe — roles rỗng với user đã được gán role

> Tài liệu tham chiếu: `docs/api/api-auth.md`

## Tóm tắt

Khi user đã được gán role đăng nhập và gọi `GET /api/v1/auth/me`, BE trả `roles: []` thay vì role đã gán.

## API ảnh hưởng

| Name  | Endpoint              | Mô tả                             |
| ----- | --------------------- | --------------------------------- |
| GetMe | `GET /api/v1/auth/me` | Lấy thông tin người dùng hiện tại |

## Hiện tượng

| Thực tế         | Mong đợi                      |
| --------------- | ----------------------------- |
| `roles: []`     | Trả role mà user đã được gán  |

| API                                    | Kết quả                            |
| -------------------------------------- | ---------------------------------- |
| `POST /api/v1/users/{id}/roles`        | ✅ Gán role vào user thành công    |
| `GET /api/v1/users/{id}/roles`         | ✅ Trả danh sách role của user     |
| `GET /api/v1/auth/me`                  | ❌ Không trả role cho user được gán |

## Dữ liệu kèm theo

- User `11111111-1111-1111-1111-111111111111`, Role `22222222-2222-2222-2222-222222222222`
```
