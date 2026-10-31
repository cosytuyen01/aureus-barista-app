# Mẫu doc API — Module CRUD

Dùng cho **1 module có thêm / xem / sửa / xóa**. Viết chung trong file này luôn:

- API **lookup**: danh sách rút gọn cho dropdown, lấy từ bảng dữ liệu (vd `GET /users/lookup`).
- API **hành động**: duyệt, tạm ngừng, ghi nhận…
- API **danh sách con**: vd `GET /projects/{id}/tasks`.

API chỉ trả danh sách giá trị cố định khai báo trong code (enum) → dùng [TEMPLATE-ENUM.md](./TEMPLATE-ENUM.md).

## Cách dùng

1. Copy khối [Mẫu](#mẫu) ở cuối file thành `docs/api/api-{module}.md`, vd `api-projects.md`.
2. Đổi `Project` / `projects` thành tên module. Thay các field bằng field thật trong DTO.
3. Xóa endpoint mà module không có. **GetList chỉ giữ 1 trong 2 kiểu**: phẳng hoặc phân trang.
4. Xóa các dòng ghi chú bắt đầu bằng `> 📝`.

Muốn AI viết hộ → xem [Dùng với AI](#dùng-với-ai).

## Quy chuẩn

### 1. Đặt tên

| Mục           | Quy chuẩn                                            | Ví dụ                                         |
| ------------- | ---------------------------------------------------- | --------------------------------------------- |
| Tên file      | `api-{module số nhiều}.md`, chữ thường, nối bằng `-` | `api-projects.md`, `api-purchase-orders.md`   |
| Phạm vi       | 1 file = 1 controller                                |                                               |
| Đường dẫn     | `/api/v1/{module số nhiều}`                          | `/api/v1/purchase-orders`                     |
| Lookup        | `GET /api/v1/{module}/lookup`                        | `/api/v1/users/lookup`                        |
| Danh sách con | `GET /api/v1/{module}/{id}/{con}`                    | `/api/v1/projects/{id}/tasks`                 |
| Hành động     | `POST /api/v1/{module}/{id}/{hành-động}`             | `/api/v1/orders/{id}/approve`                 |
| Mã lỗi        | `{MODULE}_{LÝ_DO}`, chữ hoa nối bằng `_`             | `PROJECT_NOT_FOUND`                           |

### 2. Dữ liệu

- **Tên field JSON:** PascalCase (`Id`, `CreatedAt`), theo `Program.cs` của BE. Request gửi lên dùng cùng casing. Dự án khác dùng casing khác thì sửa dòng này.
- **Kiểu dữ liệu:** `UUID` · `string` · `int` · `decimal` · `bool` · `date` (`2026-10-02`) · `datetime` (giờ UTC, `2026-10-02T08:30:00Z`). Field có thể null thì thêm `/null`, vd `string/null`.
- **Enum:** trả dạng chữ (`"Active"`). Ghi đủ các giá trị và link sang doc enum.
- **Request body:** luôn có bảng với cột Required (✅ / ❌) và ràng buộc: độ dài tối đa, min / max, định dạng.
- **Ví dụ:** dùng dữ liệu giả nhưng hợp lý. Không dán token, mật khẩu, số CCCD hay số tài khoản thật.

### 3. Response thành công

| API                      | HTTP | Trả về                                   |
| ------------------------ | ---- | ---------------------------------------- |
| GetList, kiểu phẳng      | 200  | Mảng `[ … ]`                             |
| GetList, kiểu phân trang | 200  | `{ Success, Data, Message, TotalItem }`  |
| Lookup, danh sách con    | 200  | Mảng `[ … ]`, chỉ gồm field cần hiển thị |
| GetById                  | 200  | Object                                   |
| Create                   | 201  | Object vừa tạo                           |
| Update, hành động        | 200  | Object sau khi đổi                       |
| Delete                   | 204  | Không có body                            |

**Chọn kiểu GetList:**

- **Phẳng:** dữ liệu ít (vài trăm dòng trở xuống). FE tự lọc và chia trang.
- **Phân trang:** dữ liệu nhiều hoặc tăng liên tục. Quy ước:
  - Query `pageNumber` (bắt đầu từ 1), `pageSize` (mặc định 20, tối đa 100), `keyword`, cộng thêm filter riêng của module.
  - `TotalItem` là tổng số dòng khớp bộ lọc ở mọi trang, không phải số dòng của trang hiện tại.
  - Xin trang vượt quá số trang → vẫn trả 200 với `Data: []`.
  - Ghi rõ thứ tự sắp xếp mặc định, vd `CreatedAt` mới nhất trước.

### 4. Lỗi

Mọi lỗi trả cùng 1 khuôn:

```json
{
  "Code": "PROJECT_NOT_FOUND",
  "Message": "Project not found",
  "Description": "Dự án không tồn tại hoặc ngoài phạm vi truy cập.",
  "TraceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-00"
}
```

| HTTP | Khi nào                                                              | Code                                                                  |
| ---- | -------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 400  | Dữ liệu gửi lên sai: thiếu field, sai định dạng, quá dài             | `VALIDATION_ERROR` hoặc `{MODULE}_{FIELD}_INVALID`                    |
| 401  | Chưa đăng nhập hoặc token hết hạn                                    | `UNAUTHORIZED`                                                        |
| 403  | Đã đăng nhập nhưng không đủ quyền                                    | `FORBIDDEN`                                                           |
| 404  | Không tồn tại, hoặc ngoài phạm vi truy cập                           | `{MODULE}_NOT_FOUND`                                                  |
| 409  | Trùng mã · sai trạng thái · còn dữ liệu liên quan nên không xóa được | `{MODULE}_CODE_EXISTS` · `{MODULE}_INVALID_STATE` · `{MODULE}_IN_USE` |
| 500  | Lỗi không lường trước                                                | `INTERNAL_ERROR`                                                      |

- Mỗi mã lỗi chỉ đi với 1 HTTP status.
- Chỉ ghi mã lỗi mà code BE thật sự trả, không thêm cho đủ bộ.
- Lỗi 401 và 500 áp dụng cho mọi API, không cần ghi lại ở từng endpoint.

### 5. Quyền

- Mỗi endpoint ghi dòng **Auth:** `Bearer JWT` · `Bearer JWT — role: Admin, Manager` · `Public` (không cần đăng nhập, hạn chế dùng).
- Phạm vi dữ liệu của người dùng lấy từ token. Tham số lọc client gửi lên chỉ được thu hẹp phạm vi, không được mở rộng.
- Mỗi vai trò thấy hoặc làm được khác nhau → thêm bảng **Phân quyền** (có trong mẫu).

### 6. Chưa chắc thì hỏi

Chỗ code không cho biết (quy tắc nghiệp vụ, ai được làm gì…) → ghi đúng 1 dòng `❓ Cần BE xác nhận: <câu hỏi>`. Không đoán.
Doc chỉ được merge khi đã hết dòng `❓`. Tìm nhanh: `grep -n "❓" docs/api/*.md`.

### 7. Khi API thay đổi

- Sửa API thì sửa doc trong cùng PR, cập nhật **Last Updated** và thêm 1 dòng Change Log.
- Đổi tên field, xóa field, đổi kiểu dữ liệu là thay đổi làm hỏng FE → báo FE trước và ghi rõ trong Change Log.

## Dùng với AI

Copy 1 trong 3 câu lệnh dưới, thay chỗ `[...]`, dán vào Claude Code (chạy ở thư mục gốc repo).

**Viết doc mới**

```text
Viết doc API cho [đường dẫn controller] theo phần "Quy chuẩn" và khối "Mẫu" trong docs/api/templates/TEMPLATE-CRUD.md (endpoint chỉ trả enum thì dùng docs/api/templates/TEMPLATE-ENUM.md). Lấy thông tin từ code: controller, DTO, validator, nơi khai báo mã lỗi. Chỗ code không cho biết thì ghi "❓ Cần BE xác nhận: ...", không đoán. Lưu vào docs/api/api-{module}.md. Cuối cùng liệt kê các câu ❓.
```

**Kiểm doc** (BE so với code · FE xem đã đủ để code chưa)

```text
Kiểm docs/api/[file].md theo phần "Quy chuẩn" trong docs/api/templates/TEMPLATE-CRUD.md (hoặc TEMPLATE-ENUM.md). [BE: so thêm với code ở <đường dẫn controller>.] [FE: xem đã đủ thông tin để code màn hình chưa.] Chỉ đọc, không sửa file. Trả về: Đạt / Chưa đạt, rồi từng lỗi gồm số dòng, sai gì, sửa thế nào. Chỗ thiếu thông tin ghi thành câu hỏi gửi BE.
```

**Chuyển doc cũ sang mẫu**

```text
Đọc các doc trong [docs/api/ hoặc danh sách file]. Với từng file: đề xuất mẫu CRUD hay ENUM trong docs/api/templates/, tên file mới nếu chưa đúng quy chuẩn, và việc cần sửa. API không vừa mẫu nào thì nói mẫu gần nhất và phần không vừa. Trả bảng kế hoạch rồi dừng, chờ tôi duyệt. Sau khi duyệt: viết lại từng file theo mẫu, không làm mất thông tin, doc khác code thì theo code, thiếu thông tin thì ghi "❓ Cần BE xác nhận: ...".
```

## Mẫu

````markdown
# Projects API

**Mục đích:** Quản lý dự án trong hệ thống.
**Controller:** `ProjectsController` (`src/<Project>.Api/Controllers/ProjectsController.cs`)
**Base URL:** `/api/v1/projects`
**Auth:** Bearer JWT
**Response format:** PascalCase
**Last Updated:** 2026-10-22

---

## Index

| Method | Endpoint                    | Mô tả                          |
| ------ | --------------------------- | ------------------------------ |
| GET    | `/projects`                 | Danh sách dự án                |
| GET    | `/projects/lookup`          | Danh sách rút gọn cho dropdown |
| GET    | `/projects/{id}`            | Chi tiết dự án                 |
| POST   | `/projects`                 | Tạo dự án                      |
| PUT    | `/projects/{id}`            | Sửa dự án                      |
| POST   | `/projects/{id}/deactivate` | Tạm ngừng dự án                |
| DELETE | `/projects/{id}`            | Xóa dự án                      |

## Đối tượng `Project`

> 📝 Field trả về chung cho GetList, GetById, Create, Update. Endpoint nào trả khác thì ghi riêng ở endpoint đó.

| Field        | Type        | Mô tả                                                                                       |
| ------------ | ----------- | -------------------------------------------------------------------------------------------- |
| `Id`         | UUID        | ID dự án                                                                                     |
| `Code`       | string      | Mã dự án, không trùng, không đổi sau khi tạo                                                 |
| `Name`       | string      | Tên dự án                                                                                    |
| `Description`| string/null | Mô tả                                                                                        |
| `Budget`     | decimal     | Ngân sách (VNĐ), ≥ 0                                                                         |
| `Status`     | string      | `Active` · `Inactive` · `Closed`, xem [TEMPLATE-ENUM.md](./TEMPLATE-ENUM.md)                 |
| `CreatedAt`  | datetime    | Thời điểm tạo                                                                                |

---

## GET `/api/v1/projects` — Danh sách dự án

> 📝 Giữ 1 trong 2 kiểu dưới, xóa kiểu còn lại và xóa tiêu đề "Kiểu …".

### Kiểu 1 — Phẳng

**Mục đích:** Lấy toàn bộ dự án người dùng có quyền xem. FE tự lọc và chia trang.

**Query Parameters**

| Param    | Type   | Required | Mô tả               |
| -------- | ------ | -------- | ------------------- |
| `status` | string | ❌       | Lọc theo trạng thái |

**Success Response — `200 OK`**

```json
[
  {
    "Id": "3f2b8c1e-7a4d-4e5f-9b6a-1c2d3e4f5a6b",
    "Code": "PRJ-01",
    "Name": "Dự án A",
    "Description": "Nhóm dự án nội bộ",
    "Budget": 500000000,
    "Status": "Active",
    "CreatedAt": "2026-09-15T02:30:00Z"
  }
]
```

### Kiểu 2 — Phân trang

**Mục đích:** Lấy danh sách dự án theo trang, có tìm kiếm.

**Query Parameters**

| Param        | Type   | Required | Mô tả                                      |
| ------------ | ------ | -------- | ------------------------------------------ |
| `pageNumber` | int    | ❌       | Trang, bắt đầu từ 1. Mặc định 1            |
| `pageSize`   | int    | ❌       | Số dòng mỗi trang. Mặc định 20, tối đa 100 |
| `keyword`    | string | ❌       | Tìm theo `Code` hoặc `Name`                |
| `status`     | string | ❌       | Lọc theo trạng thái                        |

**Sắp xếp mặc định:** `CreatedAt` mới nhất trước.

**Success Response — `200 OK`**

```json
{
  "Success": true,
  "Data": [
    {
      "Id": "3f2b8c1e-7a4d-4e5f-9b6a-1c2d3e4f5a6b",
      "Code": "PRJ-01",
      "Name": "Dự án A",
      "Description": "Nhóm dự án nội bộ",
      "Budget": 500000000,
      "Status": "Active",
      "CreatedAt": "2026-09-15T02:30:00Z"
    }
  ],
  "Message": null,
  "TotalItem": 125
}
```

| Field       | Type         | Mô tả                                   |
| ----------- | ------------ | --------------------------------------- |
| `Success`   | bool         | Luôn `true` khi HTTP 200                |
| `Data`      | `Project[]`  | Các dự án của trang hiện tại            |
| `Message`   | string/null  | Thông báo thêm, thường là `null`        |
| `TotalItem` | int          | Tổng số dự án khớp bộ lọc, tính mọi trang |

**Error Responses**

| HTTP | Code               | Khi nào                                |
| ---- | ------------------ | -------------------------------------- |
| 400  | `VALIDATION_ERROR` | `pageNumber` < 1 hoặc `pageSize` > 100 |

---

## GET `/api/v1/projects/lookup` — Danh sách rút gọn cho dropdown

**Mục đích:** Dropdown chọn dự án ở màn nhập công việc. Chỉ trả dự án đang `Active`, sắp xếp theo `Name`.

**Query Parameters**

| Param     | Type   | Required | Mô tả                       |
| --------- | ------ | -------- | --------------------------- |
| `keyword` | string | ❌       | Tìm theo `Code` hoặc `Name` |

**Success Response — `200 OK`**

```json
[
  {
    "Id": "3f2b8c1e-7a4d-4e5f-9b6a-1c2d3e4f5a6b",
    "Code": "PRJ-01",
    "Name": "Dự án A"
  }
]
```

| Field  | Type   | Mô tả    |
| ------ | ------ | -------- |
| `Id`   | UUID   | ID dự án |
| `Code` | string | Mã dự án |
| `Name` | string | Tên dự án |

---

## GET `/api/v1/projects/{id}` — Chi tiết dự án

**Path Parameters**

| Param | Type | Mô tả   |
| ----- | ---- | ------- |
| `id`  | UUID | ID dự án |

**Success Response — `200 OK`**: trả `Project`.

```json
{
  "Id": "3f2b8c1e-7a4d-4e5f-9b6a-1c2d3e4f5a6b",
  "Code": "PRJ-01",
  "Name": "Dự án A",
  "Description": "Nhóm dự án nội bộ",
  "Budget": 500000000,
  "Status": "Active",
  "CreatedAt": "2026-09-15T02:30:00Z"
}
```

**Error Responses**

| HTTP | Code                 | Khi nào                                  |
| ---- | -------------------- | ---------------------------------------- |
| 404  | `PROJECT_NOT_FOUND`  | Dự án không tồn tại hoặc ngoài phạm vi truy cập |

---

## POST `/api/v1/projects` — Tạo dự án

**Auth:** Bearer JWT — role: Admin, Manager

**Request Body**

```json
{
  "Code": "PRJ-01",
  "Name": "Dự án A",
  "Description": "Nhóm dự án nội bộ",
  "Budget": 500000000
}
```

| Field         | Type        | Required | Ràng buộc                  |
| ------------- | ----------- | -------- | -------------------------- |
| `Code`        | string      | ✅       | Tối đa 50 ký tự, không trùng |
| `Name`        | string      | ✅       | Tối đa 255 ký tự           |
| `Description` | string/null | ❌       | Tối đa 500 ký tự           |
| `Budget`      | decimal     | ✅       | ≥ 0                        |

**Success Response — `201 Created`**: trả `Project` vừa tạo, `Status` = `Active`.

```json
{
  "Id": "3f2b8c1e-7a4d-4e5f-9b6a-1c2d3e4f5a6b",
  "Code": "PRJ-01",
  "Name": "Dự án A",
  "Description": "Nhóm dự án nội bộ",
  "Budget": 500000000,
  "Status": "Active",
  "CreatedAt": "2026-10-02T03:15:00Z"
}
```

**Error Responses**

| HTTP | Code                   | Khi nào                                 |
| ---- | ---------------------- | --------------------------------------- |
| 400  | `VALIDATION_ERROR`     | Thiếu field bắt buộc hoặc sai ràng buộc |
| 403  | `FORBIDDEN`            | Không phải Admin hoặc Manager           |
| 409  | `PROJECT_CODE_EXISTS`  | `Code` đã tồn tại                       |

---

## PUT `/api/v1/projects/{id}` — Sửa dự án

**Auth:** Bearer JWT — role: Admin, Manager

**Path Parameters**

| Param | Type | Mô tả   |
| ----- | ---- | ------- |
| `id`  | UUID | ID dự án |

**Request Body**

```json
{
  "Name": "Dự án A (mở rộng)",
  "Description": "Nhóm dự án nội bộ, tăng phạm vi",
  "Budget": 800000000
}
```

| Field         | Type        | Required | Ràng buộc        |
| ------------- | ----------- | -------- | ---------------- |
| `Name`        | string      | ✅       | Tối đa 255 ký tự |
| `Description` | string/null | ❌       | Tối đa 500 ký tự |
| `Budget`      | decimal     | ✅       | ≥ 0              |

**Success Response — `200 OK`**: trả `Project` sau khi sửa.

```json
{
  "Id": "3f2b8c1e-7a4d-4e5f-9b6a-1c2d3e4f5a6b",
  "Code": "PRJ-01",
  "Name": "Dự án A (mở rộng)",
  "Description": "Nhóm dự án nội bộ, tăng phạm vi",
  "Budget": 800000000,
  "Status": "Active",
  "CreatedAt": "2026-09-15T02:30:00Z"
}
```

**Error Responses**

| HTTP | Code                | Khi nào                                 |
| ---- | ------------------- | --------------------------------------- |
| 400  | `VALIDATION_ERROR`  | Thiếu field bắt buộc hoặc sai ràng buộc |
| 403  | `FORBIDDEN`         | Không phải Admin hoặc Manager           |
| 404  | `PROJECT_NOT_FOUND` | Dự án không tồn tại hoặc ngoài phạm vi truy cập |

**Ghi chú:** `Code` và `Status` không sửa qua PUT. Muốn đổi trạng thái thì dùng API hành động.

---

## POST `/api/v1/projects/{id}/deactivate` — Tạm ngừng dự án

> 📝 Mẫu cho API hành động (duyệt, khóa, tạm ngừng…). Module không có thì xóa.

**Auth:** Bearer JWT — role: Admin, Manager
**Đổi trạng thái:** `Active` → `Inactive`

**Request Body**

```json
{
  "Reason": "Chờ duyệt ngân sách"
}
```

| Field    | Type   | Required | Ràng buộc        |
| -------- | ------ | -------- | ---------------- |
| `Reason` | string | ✅       | Tối đa 500 ký tự |

**Success Response — `200 OK`**: trả `Project` với `Status` = `Inactive`.

**Error Responses**

| HTTP | Code                     | Khi nào                                  |
| ---- | ------------------------ | ---------------------------------------- |
| 403  | `FORBIDDEN`              | Không phải Admin hoặc Manager            |
| 404  | `PROJECT_NOT_FOUND`      | Dự án không tồn tại hoặc ngoài phạm vi truy cập |
| 409  | `PROJECT_INVALID_STATE`  | Dự án không ở trạng thái `Active`        |

---

## DELETE `/api/v1/projects/{id}` — Xóa dự án

**Auth:** Bearer JWT — role: Admin

**Path Parameters**

| Param | Type | Mô tả   |
| ----- | ---- | ------- |
| `id`  | UUID | ID dự án |

**Success Response — `204 No Content`**

**Error Responses**

| HTTP | Code                | Khi nào                                  |
| ---- | ------------------- | ---------------------------------------- |
| 403  | `FORBIDDEN`         | Không phải Admin                         |
| 404  | `PROJECT_NOT_FOUND` | Dự án không tồn tại hoặc ngoài phạm vi truy cập |
| 409  | `PROJECT_IN_USE`    | Dự án còn công việc hoặc tài nguyên liên quan |

---

## Phân quyền

> 📝 Chỉ cần khi mỗi vai trò thấy hoặc làm được khác nhau. Không có thì xóa.

| Vai trò | Xem              | Tạo / Sửa / Tạm ngừng | Xóa |
| ------- | ---------------- | --------------------- | --- |
| Admin   | Toàn bộ          | ✅                    | ✅  |
| Manager | Toàn bộ          | ✅                    | ❌  |
| User    | Toàn bộ          | ❌                    | ❌  |

## Change Log

| Ngày       | Thay đổi |
| ---------- | -------- |
| 2026-10-22 | Tạo doc  |
````
